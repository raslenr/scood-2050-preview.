import { supabase } from './supabase';
import type { AnalyticsOrder } from './business-analytics';

export async function loadBusinessAnalytics(start: string, end: string) {
  const rows: AnalyticsOrder[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('orders')
      .select('id,created_at,status,total_amount,order_items(product_name,quantity,line_total)')
      .gte('created_at', start).lt('created_at', end)
      .order('created_at').order('id').range(offset, offset + pageSize - 1);
    if (error) throw error;
    const page = (data || []) as AnalyticsOrder[];
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}
