'use client';

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { useCart } from '@/lib/cart';
import type { MenuItem, Restaurant } from '@/lib/types';
import Shell from '@/components/Shell';
import RestAvatar, { colorFor } from '@/components/Avatar';
import FoodArt from '@/components/FoodArt';

const Back = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
);

export default function RestaurantPage() {
  const { slug } = useParams<{ slug: string }>();
  const { profile, error: profileError } = useProfile(['customer']);
  const cart = useCart(slug);
  const [rest, setRest] = useState<Restaurant | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);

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
    const map = new Map<string, MenuItem[]>();
    for (const i of items) map.set(i.category, [...(map.get(i.category) ?? []), i]);
    return Array.from(map.entries());
  }, [items]);

  const total = items.reduce((sum, i) => sum + cart.qtyOf(i.id) * i.price_kes, 0);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <Shell profile={profile} bare notabs>
      <div className="rs">
        <header className="rs-hero" style={{ background: rest ? `linear-gradient(160deg, ${colorFor(rest.name)}, #0b1220)` : '#0b1220' }}>
          <Link href="/discover" className="co-back" aria-label="Back"><Back /></Link>
          {rest && (
            <div className="rs-cluster" aria-hidden="true">
              {items.slice(0, 3).map((i) => <span key={i.id}><FoodArt name={i.name} /></span>)}
            </div>
          )}
          {rest && (
            <div className="rs-id">
              <RestAvatar name={rest.name} size={84} logoUrl={rest.logo_url} />
              <div>
                <h1>{rest.name}</h1>
                <p>{rest.tagline ?? rest.cuisine ?? ''}</p>
              </div>
            </div>
          )}
        </header>

        {error && <p className="error" role="alert" style={{ padding: 16 }}>{error}</p>}
        {rest && !rest.is_active && <p className="hm-empty" style={{ margin: 16 }}>This restaurant is joining MODO soon.</p>}

        {rest && (
          <div className="rs-info">
            <div><b>About {rest.prep_min} min</b><small>Preparation</small></div>
            <div><b>{rest.address ?? 'Kitale'}</b><small>Pickup</small></div>
            {rest.is_demo && <div><b>Sample menu</b><small>Prices are examples</small></div>}
          </div>
        )}

        {groups.map(([cat, list]) => (
          <section key={cat} className="rs-sec">
            <h2>{cat}</h2>
            {list.map((i) => {
              const qty = cart.qtyOf(i.id);
              return (
                <div key={i.id} className="rs-item">
                  <div className="rs-itxt">
                    <b>{i.name}</b>
                    {i.description && <small>{i.description}</small>}
                    <span className="rs-price">KES {i.price_kes}</span>
                  </div>
                  <div className="rs-thumb">{i.image_url ? <img src={i.image_url} alt="" /> : <FoodArt name={i.name} />}</div>
                  {qty === 0 ? (
                    <button type="button" className="rs-add" onClick={() => cart.setQty(i.id, 1)} aria-label={`Add ${i.name}`}>+</button>
                  ) : (
                    <div className="rs-step">
                      <button type="button" onClick={() => cart.setQty(i.id, qty - 1)} aria-label={`Remove one ${i.name}`}>−</button>
                      <b>{qty}</b>
                      <button type="button" onClick={() => cart.setQty(i.id, qty + 1)} aria-label={`Add one more ${i.name}`}>+</button>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        ))}
        {rest?.is_active && items.length === 0 && !error && <p className="muted" style={{ padding: 16 }}>No items on the menu yet.</p>}

        {cart.count > 0 && (
          <Link href={`/restaurant/${slug}/checkout`} className="rs-cart">
            <span>View cart · {cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
            <b>KES {total}</b>
          </Link>
        )}
      </div>
    </Shell>
  );
}
