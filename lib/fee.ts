// Estimate shown to the customer. The real fee is set by the database trigger
// (supabase/schema.sql, function set_order_fee). Keep the two in step.
const BASE_FEE = 100;
const PER_KM = 40;
const MIN_FEE = 150;
const ROAD_FACTOR = 1.3;

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a)) * ROAD_FACTOR;
}

export function estimateFee(km: number): number {
  return Math.max(MIN_FEE, Math.round((BASE_FEE + PER_KM * km) / 10) * 10);
}

// "Shop for me": the rider's shopping fee and the budget limits. The database sets the real
// shopping fee (function set_order_shopping); keep these numbers in step with it.
export const SHOP_MIN = 200;
export const SHOP_MAX = 5000;
export function shoppingFee(budget: number): number {
  return Math.max(100, Math.round((budget * 0.1) / 10) * 10);
}
