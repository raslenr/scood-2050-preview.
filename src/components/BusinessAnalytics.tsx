import { useEffect, useState } from 'react';
import { BarChart3, Clock3, ReceiptText, ShoppingBag, TrendingUp, RefreshCw } from 'lucide-react';
import { analyticsWindow, summarizeAnalytics, type AnalyticsOrder } from '../lib/business-analytics';
import { loadBusinessAnalytics } from '../lib/load-business-analytics';
import './business-analytics.css';

const periods = [1, 7, 30, 90] as const;
const labels: Record<number, string> = { 1: 'Today', 7: '7 days', 30: '30 days', 90: '90 days' };
const money = (n: number) => `${n.toLocaleString('en-TN', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} DT`;
const dateLabel = (day: string) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function comparison(current: number, previous: number) {
  if (!previous) return current ? 'No sales in previous period' : 'No change from previous period';
  const change = (current - previous) / previous * 100;
  return `${change > 0 ? '+' : ''}${change.toFixed(1)}% vs previous period`;
}

export function BusinessAnalytics({ refreshKey }: { refreshKey: unknown }) {
  const [days, setDays] = useState<number>(7);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ days: number; rows: AnalyticsOrder[]; window: ReturnType<typeof analyticsWindow>; updated: Date } | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    let busy = false;
    const refresh = async () => {
      if (busy) return;
      busy = true;
      const window = analyticsWindow(days);
      try {
        const rows = await loadBusinessAnalytics(window.previous, window.end);
        if (active) { setResult({ days, rows, window, updated: new Date() }); setError(false); }
      } catch {
        if (active) setError(true);
      } finally {
        busy = false;
        if (active) setLoading(false);
      }
    };
    setLoading(true);
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 60000);
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [days, revision, refreshKey]);
  const stats = result?.days === days ? summarizeAnalytics(result.rows, result.window) : null;
  const chart = stats ? days === 1
    ? stats.hours.map(h => ({ label: `${String(h.hour).padStart(2, '0')}:00`, revenue: h.revenue }))
    : stats.daily.map(d => ({ label: dateLabel(d.day), revenue: d.revenue })) : [];
  const maxDay = Math.max(0, ...chart.map(d => d.revenue));
  const top = stats?.ranked[0];
  const refresh = () => setRevision(n => n + 1);
  return <section className="business-analytics" aria-label="Business analytics">
    <div className="ba-toolbar">
      <div><h2>Business analytics</h2><p>Understand what sells and when your café is busiest.</p></div>
      <div className="ba-filters" aria-label="Date range">
        {periods.map(d => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{labels[d]}</button>)}
      </div>
    </div>
    <div className="ba-meta"><span>Calendar days · Tunisia time · Completed orders only</span>
      <button type="button" onClick={refresh} aria-label="Refresh analytics"><RefreshCw size={14}/> Refresh</button></div>
    {error && <div className="ba-message" role="alert">Analytics could not refresh. {stats ? 'Showing the last loaded results.' : 'Please try again.'} <button onClick={refresh}>Retry</button></div>}
    {loading && !stats && <p role="status">Loading sales data…</p>}
    {stats && <>
      <div className="ba-kpis">
        <div className="ba-kpi"><span><BarChart3 size={17}/> Completed sales</span><strong>{money(stats.revenue)}</strong><small>{comparison(stats.revenue, stats.priorRevenue)}</small></div>
        <div className="ba-kpi"><span><ReceiptText size={17}/> Completed orders</span><strong>{stats.count}</strong><small>{comparison(stats.count, stats.priorCount)}</small></div>
        <div className="ba-kpi"><span><ShoppingBag size={17}/> Average basket</span><strong>{stats.count ? money(stats.average) : '—'}</strong><small>Sales ÷ completed orders</small></div>
      </div>
      <div className="ba-panel">
        <div className="ba-panel-head"><div><h3>Sales trend</h3><p>Completed order value by {days === 1 ? 'hour' : 'order date'}</p></div><strong>{money(stats.revenue)}</strong></div>
        {stats.count === 0 ? <p className="ba-empty">No completed orders in this period yet.</p> : <>
          <div className="ba-chart" role="img" aria-label={chart.map(d => `${d.label}: ${money(d.revenue)}`).join(', ')}>
            {chart.map(d => <div key={d.label} className="ba-chart-col" title={`${d.label} · ${money(d.revenue)}`}>
              <span style={{ height: `${maxDay ? d.revenue / maxDay * 100 : 0}%` }}/>
            </div>)}
          </div>
          <div className="ba-chart-labels"><span>{chart[0].label}</span>{days > 1 && <span>{chart[Math.floor(chart.length / 2)].label}</span>}<span>{chart[chart.length - 1].label}</span></div>
        </>}
      </div>
      <div className="ba-columns">
        <div className="ba-panel">
          <div className="ba-panel-head"><div><h3><TrendingUp size={18}/> Best sellers</h3><p>Ranked by units in completed orders</p></div></div>
          {!top ? <p className="ba-empty">Product sales will appear after orders are completed.</p> :
            <ol className="ba-ranking">{stats.ranked.slice(0, 8).map((p, i) => <li key={p.name}>
              <span className="ba-rank">{i + 1}</span><div><strong>{p.name}</strong>
                <div className="ba-meter"><span style={{ width: `${p.quantity / top.quantity * 100}%` }}/></div>
                <small>{p.orders} orders · {money(p.revenue)}</small></div><b>{p.quantity} units</b>
            </li>)}</ol>}
        </div>
        <div className="ba-panel">
          <div className="ba-panel-head"><div><h3><Clock3 size={18}/> Trading insights</h3><p>Based on completed orders</p></div></div>
          {stats.count === 0 ? <p className="ba-empty">Insights will appear when there are completed orders.</p> : <>
            {top && <div className="ba-insight"><strong>Most popular</strong><p>{top.name} sold {top.quantity} units across {top.orders} orders.</p></div>}
            {stats.peak && <div className="ba-insight"><strong>Busiest hour</strong><p>{String(stats.peak.hour).padStart(2, '0')}:00–{String((stats.peak.hour + 1) % 24).padStart(2, '0')}:00 · {stats.peak.orders} completed orders.</p></div>}
          </>}
        </div>
      </div>
      <p className="ba-updated">Last loaded {result?.updated.toLocaleTimeString('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit' })} · Refreshes every minute. Sales reflect completed orders, regardless of payment method.</p>
    </>}
  </section>;
}
