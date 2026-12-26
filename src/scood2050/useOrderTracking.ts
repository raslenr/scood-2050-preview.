import { useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { readTrackedOrders, saveTrackedOrders, type TrackedOrder } from './order-tracking';

type TrackingRequest = { id: string; trackingToken: string };
type TrackingResult = { status?: string; order_number?: number } | null;

export function useOrderTracking() {
  const [orders, setOrders] = useState<TrackedOrder[]>(readTrackedOrders);
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const requestKey = JSON.stringify(orders.map(({ id, trackingToken }) => ({ id, trackingToken })));

  useEffect(() => { saveTrackedOrders(orders); }, [orders]);

  useEffect(() => {
    if (!requestKey || requestKey === '[]' || !supabaseConfigured) {
      setConnected({});
      return;
    }
    let active = true;
    let busy = false;
    const refresh = async () => {
      if (busy || document.visibilityState === 'hidden') return;
      busy = true;
      const requested = JSON.parse(requestKey) as TrackingRequest[];
      try {
        const checks = await Promise.all(requested.map(async order => {
          try {
            const { data, error } = await supabase.rpc('track_customer_order', {
              p_order_id: order.id,
              p_tracking_token: order.trackingToken
            });
            if (error) return null;
            return (data || null) as TrackingResult;
          } catch {
            return null;
          }
        }));
        if (!active) return;
        setConnected(Object.fromEntries(requested.map((order, index) => [
          order.id, Boolean(checks[index]?.status)
        ])));
        setOrders(old => {
          const next = old.map(order => {
            const index = requested.findIndex(request => request.id === order.id);
            const result = index >= 0 ? checks[index] : null;
            return result?.status && result.status !== order.status
              ? { ...order, status: result.status } : order;
          });
          return next.every((order, index) => order === old[index]) ? old : next;
        });
      } catch {
        if (active) setConnected({});
      } finally {
        busy = false;
      }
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
  }, [requestKey]);

  const rememberOrder = (id: string, number: number, status: string, trackingToken: string) => {
    if (!/^[a-f0-9]{64}$/.test(trackingToken)) return;
    setOrders(old => [{
      id, number, status, createdAt: Date.now(), trackingToken
    }, ...old.filter(order => order.id !== id)].slice(0, 5));
  };

  return { orders, connected, rememberOrder };
}
