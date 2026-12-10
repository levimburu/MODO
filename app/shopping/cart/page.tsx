'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import GroceryArt from '@/components/GroceryArt';
import { RIBack, RIChevron } from '@/components/RowIcons';
import { storeBySlug, STORE_FEE_FROM } from '@/lib/stores';
import { GROCERY_CATEGORIES } from '@/lib/groceryCatalog';
import { SHOP_MAX, SHOP_MIN, shoppingFee } from '@/lib/fee';
import { SUBST_LABEL } from '@/lib/types';
import { loadCart, saveCart, Subst, StoredCart } from '@/lib/shopCart';
import { brandStyle } from '@/lib/stores';
import { useProfile } from '@/lib/useProfile';

const ALL = GROCERY_CATEGORIES.flatMap((c) => c.products.map((p) => ({ ...p, art: c.art })));
const TrashIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);

export default function CartPage() {
  const router = useRouter();
  const { profile, error } = useProfile(['customer']);
  const [cart, setCart] = useState<StoredCart | null>(null);
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState(false);

  useEffect(() => { setCart(loadCart()); setReady(true); }, []);
  useEffect(() => { if (ready && cart) saveCart(cart); }, [cart, ready]);

  const store = storeBySlug(cart?.store ?? null);
  const lines = useMemo(() => (cart ? ALL.filter((p) => cart.items[p.id] > 0).map((p) => ({ p, n: cart.items[p.id] })) : []), [cart]);
  const count = lines.reduce((a, l) => a + l.n, 0);
  const estimate = lines.reduce((a, l) => a + l.p.price * l.n, 0);
  const budget = Math.min(SHOP_MAX, Math.max(SHOP_MIN, Math.ceil(estimate / 50) * 50));
  const over = estimate > SHOP_MAX;

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile || !ready) return <PageSkeleton />;

  const change = (id: string, d: number) => setCart((c) => {
    if (!c) return c;
    const n = (c.items[id] ?? 0) + d;
    const items = { ...c.items };
    if (n <= 0) delete items[id]; else items[id] = Math.min(20, n);
    return { ...c, items };
  });
  const clear = () => { if (cart) setCart({ ...cart, items: {} }); };

  function checkout() {
    if (!store || !cart || count === 0 || over) return;
    const list = lines.map((l) => `${l.n} × ${l.p.name}`).join('\n');
    const qs = new URLSearchParams({ mode: 'shop', store: store.slug, list, budget: String(budget), sub: cart.sub });
    router.push(`/request?${qs.toString()}`);
  }

  return (
    <Shell profile={profile} bare notabs>
      <div className="gs ct" style={brandStyle(store?.color)}>
        <header className="ct-top">
          <Link href={store ? `/shopping/${store.slug}` : '/shopping'} className="gs-circle ct-back" aria-label="Back"><RIBack /></Link>
          <h1>Cart</h1>
        </header>

        {!store || count === 0 ? (
          <div className="ct-empty">
            <h2>Your cart is empty</h2>
            <p>Pick a supermarket and add what you need. A rider will buy it for you.</p>
            <Link href="/shopping" className="gs-own">Browse supermarkets</Link>
          </div>
        ) : (
          <>
            <div className="ct-head">
              <div>
                <h2>Your Cart</h2>
                <p>{count} {count === 1 ? 'product' : 'products'} from {store.name}</p>
              </div>
              <button type="button" className="gs-circle ct-clear" onClick={clear} aria-label="Empty cart"><TrashIcon /></button>
            </div>

            <div className="ct-info">
              <b>A rider shops for you</b>
              <span>The rider collects these items at {store.name} and brings them to you. Prices are examples. You pay what is on the receipt.</span>
            </div>

            <button type="button" className="ct-pref" onClick={() => setPrefs(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3" /></svg>
              <span><b>If products are not available</b><small>{SUBST_LABEL[cart!.sub]}</small></span>
              <RIChevron />
            </button>

            <ul className="ct-lines">
              {lines.map(({ p, n }) => (
                <li key={p.id}>
                  <span className="ct-img"><GroceryArt k={p.art} /></span>
                  <span className="ct-mid">
                    <b>{p.name}</b>
                    <small>Replace: {SUBST_LABEL[cart!.sub]}</small>
                    <em>KSh {(p.price * n).toLocaleString()}</em>
                  </span>
                  <span className="ct-qty">
                    <button type="button" onClick={() => change(p.id, -1)} aria-label={n === 1 ? `Remove ${p.name}` : `Remove one ${p.name}`}>{n === 1 ? <TrashIcon /> : '−'}</button>
                    <b>{n}</b>
                    <button type="button" onClick={() => change(p.id, 1)} aria-label={`Add one more ${p.name}`}>+</button>
                  </span>
                </li>
              ))}
            </ul>

            <Link href={`/shopping/${store.slug}`} className="ct-more">Add more items</Link>

            <div className="ct-sum">
              <div><span>Items (estimate)</span><b>KSh {estimate.toLocaleString()}</b></div>
              <div><span>Shopping fee</span><b>KSh {shoppingFee(budget)}</b></div>
              <div><span>Delivery</span><b>From KSh {STORE_FEE_FROM}</b></div>
              {over && <p className="error">Over the KES {SHOP_MAX.toLocaleString()} limit. Remove some items.</p>}
            </div>
          </>
        )}

        {store && count > 0 && (
          <div className="gs-bar ct-bar">
            <span className="ct-total"><b>KSh {estimate.toLocaleString()}</b><small>estimate</small></span>
            <button type="button" onClick={checkout} disabled={over}>
              <span className="gs-bar-t">Go to checkout</span>
              <RIChevron />
            </button>
          </div>
        )}

        {prefs && cart && (
          <div className="pp-overlay" onClick={() => setPrefs(false)}>
            <div className="pp-sheet" style={{ padding: "18px 16px 20px" }} role="dialog" aria-label="If products are not available" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ margin: "0 0 12px", fontSize: 18 }}>If products are not available</h3>
              {(['call', 'similar', 'skip'] as Subst[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={cart.sub === k} className={cart.sub === k ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setCart({ ...cart, sub: k }); setPrefs(false); }}>{SUBST_LABEL[k]}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
