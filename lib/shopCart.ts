// The shopping cart lives on the customer's phone until they check out.
// One store at a time. Sample prices only; the receipt price is what the customer pays.
export type Subst = 'call' | 'similar' | 'skip';
export interface StoredCart { store: string; items: Record<string, number>; sub: Subst }

const KEY = 'modo-cart-v1';

export function loadCart(): StoredCart | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (!c || typeof c.store !== 'string' || typeof c.items !== 'object') return null;
    const items: Record<string, number> = {};
    for (const [k, v] of Object.entries(c.items as Record<string, unknown>)) {
      const n = Number(v);
      if (/^[a-z]\d{1,2}$/.test(k) && Number.isInteger(n) && n > 0 && n <= 20) items[k] = n;
    }
    const sub: Subst = c.sub === 'similar' || c.sub === 'skip' ? c.sub : 'call';
    return { store: c.store, items, sub };
  } catch { return null; }
}

export function saveCart(c: StoredCart) {
  try {
    if (Object.keys(c.items).length === 0) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(c));
  } catch { /* storage unavailable: cart just won't persist */ }
}
