export type AnalyticsOrder = {
  id: string;
  created_at: string;
  status: string;
  total_amount: number | string;
  order_items: { product_name: string; quantity: number; line_total: number | string }[];
};
const zone = 'Africa/Tunis';
const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const hourFormat = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', hourCycle: 'h23' });
function parts(date: Date) {
  return Object.fromEntries(dateParts.formatToParts(date).map(p => [p.type, p.value]));
}
export function localDay(date: Date) {
  const p = parts(date);
  return `${p.year}-${p.month}-${p.day}`;
}
function shiftDay(day: string, offset: number) {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
function midnight(day: string) {
  const target = Date.parse(day + 'T00:00:00Z');
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = parts(new Date(guess));
    const represented = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);
    guess += target - represented;
  }
  return new Date(guess).toISOString();
}
export function analyticsWindow(days: number, now = new Date()) {
  const today = localDay(now);
  const startDay = shiftDay(today, 1 - days);
  const previousDay = shiftDay(startDay, -days);
  const endDay = shiftDay(today, 1);
  return {
    start: midnight(startDay), previous: midnight(previousDay), end: midnight(endDay),
    days: Array.from({ length: days }, (_, i) => shiftDay(startDay, i))
  };
}
const numeric = (n: number | string) => Number.isFinite(Number(n)) ? Number(n) : 0;
export function summarizeAnalytics(rows: AnalyticsOrder[], window: ReturnType<typeof analyticsWindow>) {
  const start = Date.parse(window.start);
  const previous = Date.parse(window.previous);
  const end = Date.parse(window.end);
  const completed = rows.filter(o => o.status === 'Completed' && Date.parse(o.created_at) >= start && Date.parse(o.created_at) < end);
  const prior = rows.filter(o => o.status === 'Completed' && Date.parse(o.created_at) >= previous && Date.parse(o.created_at) < start);
  const revenue = completed.reduce((sum, o) => sum + numeric(o.total_amount), 0);
  const priorRevenue = prior.reduce((sum, o) => sum + numeric(o.total_amount), 0);
  const daily = new Map(window.days.map(day => [day, { day, revenue: 0, orders: 0 }]));
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0, revenue: 0 }));
  const products = new Map<string, { name: string; quantity: number; revenue: number; orders: number }>();
  for (const order of completed) {
    const date = new Date(order.created_at);
    const day = daily.get(localDay(date));
    if (day) { day.revenue += numeric(order.total_amount); day.orders++; }
    const hour = hours[Number(hourFormat.format(date))];
    hour.orders++;
    hour.revenue += numeric(order.total_amount);
    const seen = new Set<string>();
    for (const item of order.order_items || []) {
      const name = item.product_name?.trim();
      if (!name) continue;
      const key = name.toLocaleLowerCase();
      const product = products.get(key) || { name, quantity: 0, revenue: 0, orders: 0 };
      product.quantity += numeric(item.quantity);
      product.revenue += numeric(item.line_total);
      if (!seen.has(key)) { product.orders++; seen.add(key); }
      products.set(key, product);
    }
  }
  const ranked = [...products.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue || a.name.localeCompare(b.name));
  const peak = [...hours].sort((a, b) => b.orders - a.orders || a.hour - b.hour)[0];
  return { revenue, priorRevenue, count: completed.length, priorCount: prior.length,
    average: completed.length ? revenue / completed.length : 0, ranked, daily: [...daily.values()],
    hours, peak: peak.orders ? peak : null };
}
