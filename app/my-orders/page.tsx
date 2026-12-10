'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, statusLabel } from '@/lib/types';
import Shell from '@/components/Shell';
import PageSkeleton, { ListSkeleton } from '@/components/Skeleton';

const ACTIVE = ['new', 'assigned', 'picked_up'];

function repeatHref(o: Order): string {
  if (o.restaurant_id) return '/discover';
  const q = new URLSearchParams({ type: o.item_type, pl: o.pickup_label, pa: String(o.pickup_lat), pg: String(o.pickup_lng), dl: o.drop_label, da: String(o.drop_lat), dg: String(o.drop_lng) });
  return `/request?${q.toString()}`;
}

// Original empty-state picture: a paper bag with a little ghost.
const EmptyArt = () => (
  <svg width="170" height="150" viewBox="0 0 170 150" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="85" cy="78" rx="70" ry="58" fill="#fff1e6" />
    <path d="M48 62 l56 -8 l10 62 l-56 8 z" fill="#fdba74" stroke="#0B1220" strokeWidth="3.500" />
    <path d="M48 62 l56 -8 l3 18 l-56 8 z" fill="#fb923c" stroke="#0B1220" strokeWidth="3.500" />
    <circle cx="80" cy="92" r="11" fill="#fff" stroke="#0B1220" strokeWidth="3" />
    <path d="M76 90 q4 -5 8 0 q0 6 -4 7" fill="none" stroke="#0B1220" strokeWidth="2.500" />
    <path d="M96 52 c-6 -16 8 -30 20 -22 c10 7 4 22 -4 26" fill="#fff" stroke="#0B1220" strokeWidth="3.500" />
    <circle cx="106" cy="40" r="2" fill="#0B1220" /><circle cx="114" cy="40" r="2" fill="#0B1220" />
  </svg>
);

export default function MyOrders() {
  const { profile, error: profileError } = useProfile(['customer']);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<'progress' | 'history'>('progress');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase().from('orders').select('*').order('created_at', { ascending: false }).limit(100);
    if (err) setError(err.message);
    else setOrders(data as Order[]);
  }, []);

  useEffect(() => {
    if (!profile) return;
    load();
    const ch = supabase().channel('orders-tab').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load()).subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [profile, load]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  const list = (orders ?? []).filter((o) => (tab === 'progress' ? ACTIVE.includes(o.status) : !ACTIVE.includes(o.status)));

  return (
    <Shell profile={profile} bare>
      <div className="mo">
        <h1>Orders</h1>
        <div className="mo-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'progress'} className={tab === 'progress' ? 'on' : ''} onClick={() => setTab('progress')}>In progress</button>
          <button type="button" role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>History</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {orders === null && !error && <ListSkeleton />}
        {orders && list.length === 0 && (
          <div className="mo-empty">
            <EmptyArt />
            <h2>{tab === 'progress' ? 'Nothing on the way' : 'No orders yet'}</h2>
            <p>{tab === 'progress' ? 'Your active deliveries will show up here.' : "You'll be able to review past orders and reorder directly from here"}</p>
            <Link href="/orders" className="mo-cta">Start your first order</Link>
          </div>
        )}
        {list.map((o) => (
          <div key={o.id} className="mo-card">
            <Link href={`/track/${o.id}`} className="mo-main">
              <b>{o.restaurant_id ? o.pickup_label : `${ITEM_LABEL[o.item_type]} delivery`}</b>
              <small>{o.fulfilment === 'pickup' ? 'Pickup' : `${o.pickup_label} to ${o.drop_label}`}</small>
              <small>{new Date(o.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })} · KES {(o.fee_kes ?? 0) - (o.promo_discount_kes ?? 0) + (o.items_total_kes ?? 0)} · #{o.id}</small>
              <span className={`mo-st ${o.status}`}>{statusLabel(o)}</span>
            </Link>
            {!ACTIVE.includes(o.status) && <Link href={repeatHref(o)} className="btn outline small">{o.restaurant_id ? 'Order again' : 'Repeat'}</Link>}
          </div>
        ))}
      </div>
    </Shell>
  );
}
