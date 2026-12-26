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
--
-- Assumption to verify before applying: the private schema is not in the project's
-- PostgREST exposed-schema list. The app's existing private.is_scood_manager()
-- helper indicates this is already the intended internal schema.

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

-- Private implementation: SECURITY DEFINER is isolated in the non-exposed schema.
create or replace function private.submit_customer_order_tracked_impl(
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

create or replace function private.club_submit_order_tracked_impl(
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
  v_result := private.submit_customer_order_tracked_impl(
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

create or replace function private.track_customer_order_impl(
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

-- Internal implementations are not in PostgREST's exposed public schema.
grant usage on schema private to anon, authenticated;
revoke all on function private.submit_customer_order_tracked_impl(text, jsonb, text, text, text, uuid) from public;
revoke all on function private.club_submit_order_tracked_impl(text, jsonb, text, text, text, uuid) from public;
revoke all on function private.track_customer_order_impl(uuid, text) from public;
grant execute on function private.submit_customer_order_tracked_impl(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function private.club_submit_order_tracked_impl(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function private.track_customer_order_impl(uuid, text) to anon, authenticated;

-- Public API wrappers are SECURITY INVOKER and contain no privileged logic.
create or replace function public.submit_customer_order_tracked(
  p_customer text,
  p_items jsonb,
  p_table_label text,
  p_customer_phone text,
  p_notes text,
  p_idempotency_key uuid
)
returns jsonb
language sql
security invoker
set search_path = pg_catalog, public
as $function$
  select private.submit_customer_order_tracked_impl(
    p_customer, p_items, p_table_label, p_customer_phone, p_notes, p_idempotency_key
  );
$function$;

create or replace function public.club_submit_order_tracked(
  p_customer text,
  p_items jsonb,
  p_table_label text,
  p_customer_phone text,
  p_notes text,
  p_idempotency_key uuid
)
returns jsonb
language sql
security invoker
set search_path = pg_catalog, public
as $function$
  select private.club_submit_order_tracked_impl(
    p_customer, p_items, p_table_label, p_customer_phone, p_notes, p_idempotency_key
  );
$function$;

create or replace function public.track_customer_order(
  p_order_id uuid,
  p_tracking_token text
)
returns jsonb
language sql
security invoker
set search_path = pg_catalog, public
as $function$
  select private.track_customer_order_impl(p_order_id, p_tracking_token);
$function$;

revoke all on function public.submit_customer_order_tracked(text, jsonb, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.club_submit_order_tracked(text, jsonb, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.track_customer_order(uuid, text) from public, anon, authenticated;

grant execute on function public.submit_customer_order_tracked(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function public.club_submit_order_tracked(text, jsonb, text, text, text, uuid) to anon, authenticated;
grant execute on function public.track_customer_order(uuid, text) to anon, authenticated;

-- Deliberately do NOT grant anon SELECT on public.orders or public.order_items.
-- Manager SELECT remains governed by existing authenticated RLS policies.

-- Low-risk hardening for existing internal helper functions flagged by the
-- Security Advisor. These functions are currently executable only by postgres;
-- pinning search_path removes object-resolution ambiguity without changing
-- their authorization logic or return values.
alter function public.club_admin_summary_internal()
  set search_path = pg_catalog, public, auth, private;

alter function public.club_record_payment_internal(uuid)
  set search_path = pg_catalog, public, auth, private;

alter function public.club_resolve_claim_internal(uuid, boolean)
  set search_path = pg_catalog, public, auth, private;

alter function public.club_reverse_payment_internal(uuid)
  set search_path = pg_catalog, public, auth, private;
