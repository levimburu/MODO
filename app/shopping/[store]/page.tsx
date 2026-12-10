'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import GroceryArt from '@/components/GroceryArt';
import { RIBack, RIChevron } from '@/components/RowIcons';
import { storeBySlug, STORE_TIME, STORE_FEE_FROM, STORE_TAGLINE } from '@/lib/stores';
import { GROCERY_CATEGORIES, GroceryProduct, GroceryArtKey } from '@/lib/groceryCatalog';
import { SHOP_MAX, SHOP_MIN } from '@/lib/fee';
import { brandStyle } from '@/lib/stores';
import { useProfile } from '@/lib/useProfile';
import { loadCart, saveCart } from '@/lib/shopCart';

const ALL = GROCERY_CATEGORIES.flatMap((c) => c.products.map((p) => ({ ...p, art: c.art })));
const POPULAR_IDS = ['d2', 'p1', 'b1', 'p2', 'd3', 'f1', 'w1', 'p4'];
const POPULAR = POPULAR_IDS.map((id) => ALL.find((p) => p.id === id)!).filter(Boolean);

type Cart = Record<string, number>;

function Product({ p, art, qty, onAdd, onSub }: { p: GroceryProduct; art: GroceryArtKey; qty: number; onAdd: () => void; onSub: () => void }) {
  return (
    <div className="gs-prod">
      <div className="gs-tile">
        <GroceryArt k={art} />
        {qty === 0 ? (
          <button type="button" className="gs-add" onClick={onAdd} aria-label={`Add ${p.name}`}>+</button>
        ) : (
          <span className="gs-qty">
            <button type="button" onClick={onSub} aria-label={`Remove one ${p.name}`}>−</button>
            <b>{qty}</b>
            <button type="button" onClick={onAdd} aria-label={`Add one more ${p.name}`}>+</button>
          </span>
        )}
      </div>
      <span className="gs-pn">{p.name}</span>
      <span className="gs-pp">KSh {p.price.toLocaleString()}</span>
    </div>
  );
}

export default function StorePage() {
  const params = useParams<{ store: string }>();
  const router = useRouter();
  const store = storeBySlug(params?.store ?? null);
  const { profile, error } = useProfile(['customer']);
  const [cart, setCart] = useState<Cart>({});
  const [loaded, setLoaded] = useState(false);
  const [fav, setFav] = useState(false);
  const [logoBad, setLogoBad] = useState(false);
  const [q, setQ] = useState('');
  const [stuck, setStuck] = useState(false);
  const hero = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setFav((JSON.parse(localStorage.getItem('modo-fav-stores') || '[]') as string[]).includes(params?.store ?? '')); } catch { /* ignore */ }
    const c = loadCart();
    if (c && c.store === params?.store) setCart(c.items);
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (loaded && params?.store) saveCart({ store: params.store, items: cart, sub: loadCart()?.sub ?? 'call' });
  }, [cart, loaded, params?.store]);

  useEffect(() => {
    if (!loaded) return;
    const cat = new URLSearchParams(window.location.search).get('cat');
    if (cat) setTimeout(() => document.getElementById(`cat-${cat}`)?.scrollIntoView({ block: 'start' }), 400);
  }, [loaded]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 150);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const lines = useMemo(
    () => ALL.filter((p) => cart[p.id] > 0).map((p) => ({ p, n: cart[p.id] })),
    [cart],
  );
  const count = lines.reduce((a, l) => a + l.n, 0);
  const estimate = lines.reduce((a, l) => a + l.p.price * l.n, 0);
  const budget = Math.min(SHOP_MAX, Math.max(SHOP_MIN, Math.ceil(estimate / 50) * 50));
  const over = estimate > SHOP_MAX;

  const add = (id: string) => setCart((c) => ({ ...c, [id]: Math.min(20, (c[id] ?? 0) + 1) }));
  const sub = (id: string) => setCart((c) => {
    const n = (c[id] ?? 0) - 1;
    const next = { ...c };
    if (n <= 0) delete next[id]; else next[id] = n;
    return next;
  });

  function toggleFav() {
    const next = !fav;
    setFav(next);
    try {
      const cur = (JSON.parse(localStorage.getItem('modo-fav-stores') || '[]') as string[]).filter((x) => x !== params?.store);
      if (next && params?.store) cur.push(params.store);
      localStorage.setItem('modo-fav-stores', JSON.stringify(cur));
    } catch { /* ignore */ }
  }

  function checkout() {
    if (count > 0) router.push('/shopping/cart');
  }

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton variant="restaurant" />;
  if (!store) return <main className="page"><p className="error">Store not found.</p><Link href="/shopping">Back to stores</Link></main>;

  const query = q.trim().toLowerCase();
  const results = query ? ALL.filter((p) => p.name.toLowerCase().includes(query)) : [];

  return (
    <Shell profile={profile} bare notabs>
      <div className={`gs gs-store-page${count > 0 ? ' has-bar' : ''}`} style={brandStyle(store.color)}>
        <div className={`gs-sticky${stuck ? ' on' : ''}`} aria-hidden={!stuck}>
          <Link href="/shopping" className="gs-circle" aria-label="Back" tabIndex={stuck ? 0 : -1}><RIBack /></Link>
          <span className="gs-sticky-t"><b>{store.name}</b><small>{STORE_TIME} · From KES {STORE_FEE_FROM}</small></span>
          <button type="button" className="gs-circle" aria-label="Search" tabIndex={stuck ? 0 : -1} onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('gs-q')?.focus(); }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
          </button>
        </div>

        <div className="gs-hero" ref={hero}>
          <div className="gs-hero-top">
            <Link href="/shopping" className="gs-circle gs-back" aria-label="Back"><RIBack /></Link>
            <button type="button" className="gs-circle gs-back" aria-label={fav ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={fav} onClick={toggleFav}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z" /></svg>
            </button>
          </div>
          <div className="gs-hero-row">
            <span className="gs-hero-logo">
              {store.logo && !logoBad
                ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={store.logo} alt={`${store.name} logo`} onError={() => setLogoBad(true)} />
                : <b>{store.name}</b>}
            </span>
            <span className="gs-hero-t">
              <h1>{store.name}</h1>
              <small>{STORE_TAGLINE}</small>
            </span>
            <span className="gs-hero-go"><RIChevron /></span>
          </div>
          <svg className="gs-wave" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 V10 Q100 -6 200 8 T400 8 V24 Z" fill="#f8fafc" /></svg>
        </div>

        <div className="gs-facts">
          <span>
            <i className="gs-blob y"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1220" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.500 1.500M10 3h4" /></svg></i>
            <b>{STORE_TIME}</b><small>Delivery time</small>
          </span>
          <span>
            <i className="gs-blob p"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1220" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17l4-8h5l3 8M9 9H7" /></svg></i>
            <b>From KES {STORE_FEE_FROM}</b><small>Delivery fee</small>
          </span>
        </div>

        <label className="gs-search gs-search-big">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
          <input id="gs-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search in ${store.name}`} aria-label={`Search in ${store.name}`} />
        </label>

        <p className="gs-note"><span className="gs-sample">Sample range</span> Items and prices are examples. A rider buys what you pick and you pay the price on the shop receipt.</p>

        {query ? (
          <section>
            <h2 className="gs-h">{results.length} {results.length === 1 ? 'result' : 'results'}</h2>
            <div className="gs-grid-prod">
              {results.map((p) => <Product key={p.id} p={p} art={p.art} qty={cart[p.id] ?? 0} onAdd={() => add(p.id)} onSub={() => sub(p.id)} />)}
            </div>
            {results.length === 0 && <p className="gs-empty">Nothing matches. Try another word, or write it on your list at the next step.</p>}
          </section>
        ) : (
          <>
            <section>
              <h2 className="gs-h">Popular items <span className="gs-arrow"><RIChevron /></span></h2>
              <div className="gs-rail">
                {POPULAR.map((p) => <Product key={p.id} p={p} art={p.art} qty={cart[p.id] ?? 0} onAdd={() => add(p.id)} onSub={() => sub(p.id)} />)}
              </div>
            </section>

            <section>
              <h2 className="gs-h">Shop by category</h2>
              <div className="gs-catgrid">
                {GROCERY_CATEGORIES.map((c) => (
                  <a key={c.id} href={`#cat-${c.id}`} className="gs-cat" onClick={(e) => { e.preventDefault(); document.getElementById(`cat-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                    <i><GroceryArt k={c.art} /></i>
                    <span>{c.name}</span>
                  </a>
                ))}
              </div>
            </section>

            {GROCERY_CATEGORIES.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} className="gs-sec">
                <h2 className="gs-h">{c.name} <span className="gs-arrow"><RIChevron /></span></h2>
                <div className="gs-rail">
                  {c.products.map((p) => <Product key={p.id} p={p} art={c.art} qty={cart[p.id] ?? 0} onAdd={() => add(p.id)} onSub={() => sub(p.id)} />)}
                </div>
              </section>
            ))}

            <p className="gs-more">Can&apos;t find something? Add it in your own words on the next step.</p>
            <Link href={`/request?mode=shop&store=${store.slug}`} className="gs-own">Write my own list</Link>
          </>
        )}

        {count > 0 && (
          <div className="gs-bar">
            <button type="button" onClick={checkout}>
              <span className="gs-bar-n">{count}</span>
              <span className="gs-bar-t">View cart</span>
              <span className="gs-bar-p">KSh {estimate.toLocaleString()}</span>
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}
