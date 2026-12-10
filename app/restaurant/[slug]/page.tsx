'use client';

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { useCart } from '@/lib/cart';
import type { MenuItem, Restaurant } from '@/lib/types';
import Shell from '@/components/Shell';
import RestAvatar, { colorFor } from '@/components/Avatar';
import FoodArt from '@/components/FoodArt';
import { IconSearch } from '@/components/Icons';
import PageSkeleton from '@/components/Skeleton';

const Back = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
);
const Heart = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7.500-4.600-9.200-9.400C1.700 7.400 3.800 4.500 6.800 4.500c2 0 3.500 1.100 5.200 3 1.700-1.900 3.200-3 5.200-3 3 0 5.100 2.900 4 6.100C19.500 15.400 12 20 12 20z" /></svg>
);
const Clock = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1220" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="13" r="7.500" /><path d="M12 9v4l2.500 1.500M10 3h4" /></svg>
);
const Rider = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1220" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h4l3-6h3l2 6M13 11l-1-3H9" /></svg>
);

const Walk = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0B1220" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="13" cy="4.500" r="2" /><path d="M9 21l2.500-6-2-2.500 1-4.500 3.500 2 2.500 1.500M11.500 15l3 2.500V21M10 8.500L7 10" /></svg>
);

const PASTELS = ['#FFF1E6', '#FDECEC', '#EAF6EE', '#FFF8DC', '#EEF0FF', '#E8F6F8'];
const pastel = (name: string) => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return PASTELS[h % PASTELS.length];
};
const slugId = (c: string) => 'cat-' + c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Illustrated cover used until a real cover photo (restaurants.cover_url) is uploaded.
function Cover({ rest, items }: { rest: Restaurant; items: MenuItem[] }) {
  const c = colorFor(rest.name);
  const dishes = items.slice(0, 3);
  return (
    <div className={rest.cover_url?.includes('/banner-') ? 'rs-cover rs-banner' : 'rs-cover'} style={rest.cover_url ? { backgroundImage: `url(${rest.cover_url})` } : { background: `linear-gradient(135deg, ${c}, ${c}dd 55%, #0b1220)` }}>
      {!rest.cover_url && (
        <>
          <svg className="rs-zig" viewBox="0 0 200 200" aria-hidden="true">
            <path d="M0 40 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 M0 80 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".16" />
          </svg>
          <div className="rs-dishes" aria-hidden="true">
            {dishes.map((d, i) => <span key={d.id} className={`rs-d${i}`}><FoodArt name={d.name} /></span>)}
          </div>
        </>
      )}
      <div className="rs-shade" />
    </div>
  );
}

export default function RestaurantPage() {
  const { slug } = useParams<{ slug: string }>();
  const { profile, error: profileError } = useProfile(['customer']);
  const cart = useCart(slug);
  const [rest, setRest] = useState<Restaurant | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState('');
  const [liked, setLiked] = useState(false);
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [q, setQ] = useState('');
  const [searching, setSearching] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'pickup') setMode('pickup');
  }, []);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: r, error: err } = await supabase().from('restaurants').select('*').eq('slug', slug).maybeSingle();
      if (err || !r) {
        setError(err?.message ?? 'Restaurant not found');
        return;
      }
      setRest(r as Restaurant);
      const { data: m } = await supabase().from('menu_items').select('*').eq('restaurant_id', (r as Restaurant).id).eq('is_available', true).order('sort');
      setItems((m ?? []) as MenuItem[]);
    })();
  }, [profile, slug]);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const map = new Map<string, MenuItem[]>();
    for (const i of items) {
      if (needle && !(i.name + ' ' + (i.description ?? '')).toLowerCase().includes(needle)) continue;
      map.set(i.category, [...(map.get(i.category) ?? []), i]);
    }
    return Array.from(map.entries());
  }, [items, q]);

  // Highlight the tab of the section currently under the tab bar.
  useEffect(() => {
    if (!groups.length) return;
    const els = groups.map(([c]) => document.getElementById(slugId(c))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setActive(seen.target.id);
      },
      { rootMargin: '-110px 0px -65% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [groups]);

  const goTo = (c: string) => {
    const id = slugId(c);
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const total = items.reduce((sum, i) => sum + cart.qtyOf(i.id) * i.price_kes, 0);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton variant="restaurant" />;

  const Adder = ({ i }: { i: MenuItem }) => {
    const qty = cart.qtyOf(i.id);
    return qty === 0 ? (
      <button type="button" className="rs-add" onClick={() => cart.setQty(i.id, 1)} aria-label={`Add ${i.name}`}>+</button>
    ) : (
      <div className="rs-step">
        <button type="button" onClick={() => cart.setQty(i.id, qty - 1)} aria-label={`Remove one ${i.name}`}>−</button>
        <b>{qty}</b>
        <button type="button" onClick={() => cart.setQty(i.id, qty + 1)} aria-label={`Add one more ${i.name}`}>+</button>
      </div>
    );
  };

  const Photo = ({ i }: { i: MenuItem }) => (
    <div className="rs-photo" style={{ background: pastel(i.name) }}>
      {i.image_url ? <img src={i.image_url} alt="" /> : <FoodArt name={i.name} />}
      <Adder i={i} />
    </div>
  );

  return (
    <Shell profile={profile} bare notabs>
      <div className="rs">
        <header className="rs-hero">
          {rest ? <Cover rest={rest} items={items} /> : <div className="rs-cover" style={{ background: '#0b1220' }} />}
          <div className="rs-bar">
            <Link href="/discover" className="rs-circle" aria-label="Back"><Back /></Link>
            <span className="rs-bar-r">
              <button type="button" className="rs-circle" aria-label="Search the menu" onClick={() => setSearching((s) => !s)}><IconSearch /></button>
              <button type="button" className={liked ? 'rs-circle liked' : 'rs-circle'} aria-label="Favourite" aria-pressed={liked} onClick={() => setLiked((l) => !l)}><Heart /></button>
            </span>
          </div>
          {rest && (
            <div className="rs-id">
              <RestAvatar name={rest.name} size={72} logoUrl={rest.logo_url} />
              <div>
                <h1>{rest.name}</h1>
                <p><span className="rs-badge" aria-hidden="true">✓</span>{rest.tagline ?? rest.cuisine ?? 'Delivered by MODO riders'}</p>
              </div>
            </div>
          )}
        </header>

        <div className="rs-sheet">
          {searching && (
            <input className="rs-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu" aria-label="Search the menu" />
          )}

          <div className="rs-seg" role="tablist" aria-label="Order type">
            <button type="button" role="tab" aria-selected={mode === 'delivery'} className={mode === 'delivery' ? 'on' : ''} onClick={() => setMode('delivery')}>Delivery</button>
            <button type="button" role="tab" aria-selected={mode === 'pickup'} className={mode === 'pickup' ? 'on' : ''} onClick={() => setMode('pickup')}>Pickup</button>
          </div>

          {error && <p className="error" role="alert" style={{ padding: 16 }}>{error}</p>}
          {rest && !rest.is_active && <p className="hm-empty" style={{ margin: 16 }}>This restaurant is joining MODO soon.</p>}

          {rest && (
            <div className="rs-facts">
              <div><span className="rs-fi" style={{ background: '#FDE9C4' }}><Clock /></span><span><b>{mode === 'pickup' ? `${rest.prep_min} min` : `${rest.prep_min}–${rest.prep_min + 15} min`}</b><small>{mode === 'pickup' ? 'Pickup time' : 'Delivery time'}</small></span></div>
              {mode === 'pickup' ? (
                <div><span className="rs-fi" style={{ background: '#DCF5E4' }}><Walk /></span><span><b>Free</b><small>{rest.address ?? 'Collect in store'}</small></span></div>
              ) : (
                <div><span className="rs-fi" style={{ background: '#FCDDE3' }}><Rider /></span><span><b>From KES 150</b><small>Delivery fee</small></span></div>
              )}
            </div>
          )}

          {rest && (
            <div className="rs-ticket">
              <span className="rs-ticket-art" aria-hidden="true">{mode === 'pickup' ? <Walk /> : <Rider />}</span>
              {mode === 'pickup' ? (
                <span><b>Collect it yourself</b><small>No delivery fee. Pay when you order, then pick up in store.</small></span>
              ) : (
                <span><b>Picked up and delivered</b><small>by a MODO rider, straight to your door</small></span>
              )}
            </div>
          )}

          {groups.length > 0 && (
            <div className="rs-tabs" ref={tabsRef} role="tablist">
              {groups.map(([c]) => (
                <button key={c} type="button" role="tab" aria-selected={active === slugId(c)} className={active === slugId(c) ? 'on' : ''} onClick={() => goTo(c)}>{c}</button>
              ))}
            </div>
          )}

          {groups.map(([cat, list], gi) => (
            <section key={cat} id={slugId(cat)} className="rs-sec">
              <div className="rs-sh">
                <div>
                  <h2>{cat}</h2>
                  {gi === 0 && <p>Our most ordered and budget-friendly options</p>}
                </div>
                {gi === 0 && <span className="rs-arrow" aria-hidden="true">→</span>}
              </div>
              {gi === 0 ? (
                <div className="rs-rail">
                  {list.map((i) => (
                    <div key={i.id} className="rs-card">
                      <Photo i={i} />
                      <b>{i.name}</b>
                      <span className="rs-price">KES {i.price_kes}</span>
                    </div>
                  ))}
                </div>
              ) : (
                list.map((i) => (
                  <div key={i.id} className="rs-item">
                    <div className="rs-itxt">
                      <b>{i.name}</b>
                      {i.description && <small>{i.description}</small>}
                      <span className="rs-price">KES {i.price_kes}</span>
                    </div>
                    <Photo i={i} />
                  </div>
                ))
              )}
            </section>
          ))}
          {rest?.is_active && items.length === 0 && !error && <p className="muted" style={{ padding: 16 }}>No items on the menu yet.</p>}
          {q && groups.length === 0 && <p className="muted" style={{ padding: 16 }}>Nothing matches “{q}”.</p>}
        </div>

        {cart.count > 0 && (
          <Link href={mode === 'pickup' ? `/restaurant/${slug}/checkout?mode=pickup` : `/restaurant/${slug}/checkout`} className="rs-cart">
            <span>View cart · {cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
            <b>KES {total}</b>
          </Link>
        )}
      </div>
    </Shell>
  );
}
