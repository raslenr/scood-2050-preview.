-- SCOOD: privacy-preserving customer order tracking
-- REVIEW DRAFT ONLY. Do not run against production until reviewed and explicitly approved.
--
-- Root cause: anonymous customers currently poll public.orders directly. The anon
-- role intentionally has no SELECT grant; authenticated managers already have
-- SELECT grants guarded by the Managers can read SCOOD orders RLS policy.
--
-- This draft keeps orders/order_items private and gives each customer order a
-- high-entropy bearer token. Only SHA-256(token) is stored. The tracking RPC
-- returns order number, status and creation time; it never returns customer PII.

create table if not exists private.order_tracking_tokens (
  token_hash bytea primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists order_tracking_tokens_order_id_idx
  on private.order_tracking_tokens (order_id);

create index if not exists order_tracking_tokens_expires_at_idx
  on private.order_tracking_tokens (expires_at);

alter table private.order_tracking_tokens enable row level security;
revoke all on table private.order_tracking_tokens from public, anon, authenticated;

-- The customer-facing submit wrapper delegates order validation, pricing,
-- stock checks and idempotency to the existing canonical RPC.
create or replace function public.submit_customer_order_tracked(
  p_customer text,
  p_items jsonb,
  p_table_label text,
  p_customer_phone text,
  p_notes text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private, extensions
as $function$
declare
  v_result jsonb;
  v_tracking_token text;
begin
  v_result := public.submit_customer_order(
    p_customer,
    p_items,
    p_table_label,
    p_customer_phone,
    p_notes,
    p_idempotency_key
  );

  if v_result->>'id' is null then
    raise exception 'Order submission did not return an order identifier.';
  end if;

  -- 256 bits of cryptographically secure entropy; only the digest is persisted.
  v_tracking_token := encode(extensions.gen_random_bytes(32), 'hex');

  insert into private.order_tracking_tokens (token_hash, order_id, expires_at)
  values (
    extensions.digest(convert_to(v_tracking_token, 'UTF8'), 'sha256'),
    (v_result->>'id')::uuid,
    now() + interval '30 days'
  );

  delete from private.order_tracking_tokens where expires_at < now();

  return v_result || jsonb_build_object('tracking_token', v_tracking_token);
end;
$function$;

-- Club orders use the same secure order path and preserve existing loyalty linking.
create or replace function public.club_submit_order_tracked(
  p_customer text,
  p_items jsonb,
  p_table_label text,
  p_customer_phone text,
  p_notes text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private, extensions
as $function$
declare
  v_result jsonb;
  v_settings jsonb;
begin
  v_result := public.submit_customer_order_tracked(
    p_customer,
    p_items,
    p_table_label,
    p_customer_phone,
    p_notes,
    p_idempotency_key
  );

  select settings into v_settings
  from public.club_settings
  where id = 1;

  if auth.uid() is not null
     and coalesce((v_settings->>'enabled')::boolean, false)
     and exists (
       select 1 from public.club_members where user_id = auth.uid()
     )
     and coalesce((v_result->>'duplicate')::boolean, false) = false then
    insert into public.club_order_links (order_id, user_id)
    values ((v_result->>'id')::uuid, auth.uid())
    on conflict (order_id) do nothing;
  end if;

  return v_result;
end;
$function$;

-- Opaque-token lookup. This function intentionally returns no customer name,
-- phone number, table label, notes, total, line items or payment data.
create or replace function public.track_customer_order(
  p_order_id uuid,
  p_tracking_token text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private, extensions
as $function$
declare
  v_result jsonb;
begin
  if p_order_id is null
     or p_tracking_token is null
     or p_tracking_token !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select jsonb_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'created_at', o.created_at
  )
  into v_result
  from private.order_tracking_tokens t
  join public.orders o on o.id = t.order_id
  where t.order_id = p_order_id
    and t.token_hash = extensions.digest(convert_to(p_tracking_token, 'UTF8'), 'sha256')
    and t.expires_at > now()
  order by t.created_at desc
  limit 1;

  return v_result;
end;
$function$;

revoke all on function public.submit_customer_order_tracked(text, jsonb, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.club_submit_order_tracked(text, jsonb, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.track_customer_order(uuid, text) from public, anon, authenticated;

grant execute on function public.submit_customer_order_tracked(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function public.club_submit_order_tracked(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function public.track_customer_order(uuid, text) to anon, authenticated;

-- Deliberately do NOT grant anon SELECT on public.orders or public.order_items.
-- Manager SELECT remains governed by existing authenticated RLS policies.
