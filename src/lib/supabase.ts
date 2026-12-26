import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && key);
export const supabase = createClient(
  url || "https://rgiozhivczfvvzqgpcps.supabase.co",
  key || "missing-publishable-key",
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);

export type DbProduct = {
  id: number; name: string; ar: string; price: number; category: string;
  img: string; available: boolean; is_active: boolean; description?: string | null;
  description_ar?: string | null; sort_order: number;
};
export type DbCategory = { name: string; ar: string | null; sort_order: number; is_active: boolean };
export type DbOrder = {
  id: string; order_number: number; customer: string; customer_phone: string | null;
  table_label: string | null; notes: string | null; total_amount: number;
  status: string; created_at: string;
  order_items: Array<{ id: string; product_name: string; product_ar: string; quantity: number; unit_price: number; line_total: number; product_img: string }>;
};

export function productFromDb(p: DbProduct) {
  return { id: Number(p.id), name: p.name, ar: p.ar || p.name, price: Number(p.price),
    category: p.category, img: p.img || "", description: p.description || "", available: Boolean(p.available) && Boolean(p.is_active) };
}
export async function loadPublicProducts() {
  const { data, error } = await supabase.from("products")
    .select("id,name,ar,price,category,img,available,is_active,sort_order,description")
    .eq("is_active", true).eq("available", true).order("sort_order").order("id");
  if (error) throw error;
  return (data || []).map(productFromDb);
}
export async function loadPublicCategories() {
  const { data, error } = await supabase.from("categories")
    .select("name,ar,sort_order,is_active").eq("is_active", true).order("sort_order");
  if (error) throw error;
  return (data || []) as DbCategory[];
}
export async function requireScoodManager() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Please sign in with the SCOOD manager email.");
  const { data, error } = await supabase.from("manager_profiles")
    .select("user_id,display_name,role,is_active").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  if (!data || !data.is_active || !["manager", "admin"].includes(data.role))
    throw new Error("This account is not authorized as a SCOOD manager yet.");
  return { user, profile: data };
}
export async function loadManagerProducts() {
  const { data, error } = await supabase.from("products")
    .select("*").order("sort_order").order("id");
  if (error) throw error;
  return (data || []) as DbProduct[];
}
export async function loadManagerCategories() {
  const { data, error } = await supabase.from("categories")
    .select("*").order("sort_order").order("name");
  if (error) throw error;
  return (data || []) as DbCategory[];
}
export async function loadManagerOrders() {
  const { data, error } = await supabase.from("orders")
    .select("*,order_items(*)").order("created_at", { ascending: false }).limit(250);
  if (error) throw error;
  return (data || []) as DbOrder[];
}
export function orderForAdmin(o: DbOrder) {
  return { id: o.order_number, uuid: o.id, customer: o.customer,
    items: (o.order_items || []).map(i => `${i.quantity} × ${i.product_name}`).join(", "),
    total: Number(o.total_amount), status: o.status,
    tableLabel: o.table_label || "", phone: o.customer_phone || "", notes: o.notes || "",
    time: new Date(o.created_at).toLocaleString(), createdAt: o.created_at };
}
