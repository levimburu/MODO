// Rider reward points: 10 per delivery + 2 per km (awarded by the database when an order is delivered),
// plus bonus points a dispatcher can give.
export interface PointRow {
  id: number;
  rider_id: string;
  order_id: number | null;
  points: number;
  reason: 'delivery' | 'bonus';
  note: string | null;
  created_at: string;
}

export const TIERS = [
  { name: 'Bronze', min: 0, color: '#B45309', bg: '#FEF3C7' },
  { name: 'Silver', min: 500, color: '#475569', bg: '#E2E8F0' },
  { name: 'Gold', min: 1500, color: '#A16207', bg: '#FEF08A' },
] as const;

export function tierFor(total: number) {
  let i = 0;
  TIERS.forEach((t, k) => { if (total >= t.min) i = k; });
  const cur = TIERS[i];
  const next = TIERS[i + 1] ?? null;
  const pct = next ? Math.min(100, Math.round(((total - cur.min) / (next.min - cur.min)) * 100)) : 100;
  return { cur, next, pct, toNext: next ? next.min - total : 0 };
}
