import { useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { readTrackedOrders, saveTrackedOrders, type TrackedOrder } from './order-tracking';

export function useOrderTracking() {
  const [orders, setOrders] = useState<TrackedOrder[]>(readTrackedOrders);
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const ids = orders.map(o => o.id).join(',');
  useEffect(() => { saveTrackedOrders(orders); }, [orders]);
  useEffect(() => {
    if (!ids || !supabaseConfigured) return;
    let active = true;
    let busy = false;
    const refresh = async () => {
      if (busy || document.visibilityState === 'hidden') return;
      busy = true;
      const requested = ids.split(',');
      try {
        const { data, error } = await supabase.from('orders').select('id,status').in('id', requested);
        if (!active) return;
        if (error) throw error;
        const rows = (data || []) as { id: string; status: string }[];
        setConnected(Object.fromEntries(requested.map(id => [id, rows.some(row => row.id === id)])));
        setOrders(old => {
          const next = old.map(order => {
            const row = rows.find(r => r.id === order.id);
            return row && typeof row.status === 'string' && row.status !== order.status
              ? { ...order, status: row.status } : order;
          });
          return next.every((order, i) => order === old[i]) ? old : next;
        });
      } catch {
        if (active) setConnected({});
      } finally { busy = false; }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 10000);
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [ids]);
  const rememberOrder = (id: string, number: number, status: string) => {
    setOrders(old => [{ id, number, status, createdAt: Date.now() }, ...old.filter(o => o.id !== id)].slice(0, 5));
  };
  return { orders, connected, rememberOrder };
}
