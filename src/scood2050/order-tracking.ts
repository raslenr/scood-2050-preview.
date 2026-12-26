export const ORDER_STAGES = ['New', 'Accepted', 'Preparing', 'Ready', 'Completed'] as const;
export type TrackedOrder = {
  id: string;
  number: number;
  status: string;
  createdAt: number;
  trackingToken: string;
};
export const TRACKING_STORAGE = 'scood_customer_tracking_v1';

export function stageIndex(status: string) {
  return ORDER_STAGES.findIndex(stage => stage.toLowerCase() === status.toLowerCase());
}
export function isClosed(status: string) {
  return ['completed', 'cancelled', 'rejected'].includes(status.toLowerCase());
}
export function readTrackedOrders(): TrackedOrder[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(TRACKING_STORAGE) || '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((o): o is TrackedOrder => o && typeof o.id === 'string' &&
      typeof o.number === 'number' && typeof o.status === 'string' && typeof o.createdAt === 'number' &&
      typeof o.trackingToken === 'string' && /^[a-f0-9]{64}$/.test(o.trackingToken)).slice(0, 5);
  } catch { return []; }
}
export function saveTrackedOrders(orders: TrackedOrder[]) {
  try { localStorage.setItem(TRACKING_STORAGE, JSON.stringify(orders.slice(0, 5))); } catch { /* storage may be unavailable */ }
}
