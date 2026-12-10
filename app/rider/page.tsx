'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, STATUS_LABEL, SUBST_LABEL } from '@/lib/types';
import { addressSummary } from '@/components/AddressFields';
import OrderItems from '@/components/OrderItems';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';
import Link from 'next/link';
import { tierFor } from '@/lib/points';

const Phone = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
);
const Nav = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 18-8-4-8 4z" /></svg>
);

const kes = (n: number | null | undefined) => `KES ${(n ?? 0).toLocaleString('en-KE')}`;

export default function RiderPage() {
  const { profile, error: profileError } = useProfile(['rider']);
  const [online, setOnline] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [points, setPoints] = useState(0);
  const [done, setDone] = useState<{ fee_kes: number | null }[]>([]);
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'mine' | 'new'>('mine');
  const lastSent = useRef(0);

  useEffect(() => {
    if (profile) setOnline(profile.is_online);
  }, [profile]);

  const load = useCallback(async () => {
    if (!profile) return;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const [a, d, pt] = await Promise.all([
      supabase().from('orders').select('*').in('status', ['new', 'assigned', 'picked_up']).order('created_at', { ascending: true }),
      supabase().from('orders').select('fee_kes').eq('rider_id', profile.id).eq('status', 'delivered').gte('created_at', start.toISOString()),
      supabase().from('rider_points').select('points').eq('rider_id', profile.id),
    ]);
    if (pt.data) setPoints((pt.data as { points: number }[]).reduce((n, r) => n + r.points, 0));
    if (a.error) setError(a.error.message);
    else setOrders(a.data as Order[]);
    if (d.data) setDone(d.data as { fee_kes: number | null }[]);
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    load();
    const ch = supabase()
      .channel('rider-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [profile, load]);

  // Share the rider's position while online (at most every 5 seconds).
  useEffect(() => {
    if (!profile || !online) return;
    if (!('geolocation' in navigator)) {
      setError('This phone cannot share its location.');
      return;
    }
    const watch = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, heading } = pos.coords;
        setHere({ lat: latitude, lng: longitude });
        const now = Date.now();
        if (now - lastSent.current < 5000) return;
        lastSent.current = now;
        const { error: err } = await supabase()
          .from('rider_locations')
          .upsert({ rider_id: profile.id, lat: latitude, lng: longitude, heading: heading ?? null, updated_at: new Date().toISOString() });
        if (err) setError(err.message);
      },
      (err) => setError(`Location: ${err.message}. Allow location access for MODO.`),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [profile, online]);

  async function toggleOnline() {
    if (!profile) return;
    const next = !online;
    setOnline(next);
    const { error: err } = await supabase().from('profiles').update({ is_online: next }).eq('id', profile.id);
    if (err) {
      setOnline(!next);
      setError(err.message);
    }
  }

  async function accept(id: number) {
    if (!profile) return;
    setError(null);
    const { error: err } = await supabase().from('orders').update({ rider_id: profile.id, status: 'assigned' }).eq('id', id);
    if (err) setError(err.message);
    else setTab('mine');
    load();
  }

  async function advance(o: Order) {
    setError(null);
    const next = o.status === 'assigned' ? 'picked_up' : 'delivered';
    const { error: err } = await supabase().from('orders').update({ status: next }).eq('id', o.id);
    if (err) setError(err.message);
    load();
  }

  const mine = useMemo(() => orders.filter((o) => o.rider_id === profile?.id), [orders, profile]);
  const open = useMemo(() => orders.filter((o) => o.status === 'new' && !o.rider_id), [orders]);
  const earned = done.reduce((s, o) => s + (o.fee_kes ?? 0), 0);

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = [];
    mine.forEach((o) => {
      out.push({ id: `p${o.id}`, lat: o.pickup_lat, lng: o.pickup_lng, label: `#${o.id} pickup`, kind: 'pickup' });
      out.push({ id: `d${o.id}`, lat: o.drop_lat, lng: o.drop_lng, label: `#${o.id} drop-off`, kind: 'drop' });
    });
    if (here) out.push({ id: 'me', lat: here.lat, lng: here.lng, label: 'You', kind: 'rider' });
    return out;
  }, [mine, here]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  const first = (profile.full_name ?? 'Rider').trim().split(' ')[0];

  return (
    <Shell profile={profile} bare>
      <div className="rd">
        <section className="rd-top">
          <div className="rd-hi">
            <span className="rd-av" aria-hidden="true">{first.charAt(0).toUpperCase()}</span>
            <span><small>Rider</small><b>Hi, {first}</b></span>
          </div>
          <button type="button" className={online ? 'rd-tg on' : 'rd-tg'} aria-pressed={online} onClick={toggleOnline}>
            <i aria-hidden="true" />{online ? 'Online' : 'Offline'}
          </button>
        </section>

        <section className="rd-sheet">
          <div className="rd-stats">
            <div><small>Delivered today</small><b>{done.length}</b></div>
            <div><small>Earned today</small><b>{kes(earned)}</b></div>
            <div><small>Active now</small><b>{mine.length}</b></div>
          </div>

          {(() => { const t = tierFor(points); return (
            <Link href="/rider/rewards" className="rd-pts">
              <span className="rd-pts-star" aria-hidden="true">★</span>
              <span className="rd-pts-tx"><b>{points.toLocaleString('en-KE')} points</b><small>{t.next ? `${t.toNext.toLocaleString('en-KE')} to ${t.next.name}` : 'Top level reached'}</small></span>
              <span className="rd-pts-tier" style={{ background: t.cur.bg, color: t.cur.color }}>{t.cur.name}</span>
              <span className="rd-pts-bar"><i style={{ width: `${t.pct}%` }} /></span>
            </Link>
          ); })()}

          <div className="rd-map"><Map pins={pins} height={220} /></div>

          {error && <p className="error rd-err" role="alert">{error}</p>}

          <div className="rd-seg" role="tablist" aria-label="Jobs">
            <button type="button" role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>My deliveries{mine.length > 0 && <em>{mine.length}</em>}</button>
            <button type="button" role="tab" aria-selected={tab === 'new'} className={tab === 'new' ? 'on' : ''} onClick={() => setTab('new')}>New requests{online && open.length > 0 && <em>{open.length}</em>}</button>
          </div>

          {tab === 'mine' && (
            <>
              {mine.length === 0 && (
                <div className="rd-empty">
                  <b>No active deliveries</b>
                  <span>{online ? 'Accept a request to start earning.' : 'Go online to receive requests.'}</span>
                  {!online && <button type="button" className="btn primary" onClick={toggleOnline}>Go online</button>}
                  {online && open.length > 0 && <button type="button" className="btn primary" onClick={() => setTab('new')}>See {open.length} new request{open.length > 1 ? 's' : ''}</button>}
                </div>
              )}
              {mine.map((o) => {
                const goingToPickup = o.status === 'assigned';
                const target = goingToPickup ? { lat: o.pickup_lat, lng: o.pickup_lng } : { lat: o.drop_lat, lng: o.drop_lng };
                const addr = addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit });
                const phone = goingToPickup ? o.pickup_contact_phone : o.recipient_phone;
                return (
                  <article key={o.id} className="rd-job">
                    <header>
                      <span className="rd-no">Order #{o.id}</span>
                      <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                    </header>
                    <div className="rd-route">
                      <span className="rd-rail"><i /><b /><i className="sq" /></span>
                      <span className="rd-stops">
                        <span><small>Pickup</small><b>{o.pickup_label}</b></span>
                        <span><small>Drop-off</small><b>{o.drop_label}</b></span>
                      </span>
                      <span className="rd-fee"><small>You earn</small><b>{kes(o.fee_kes)}</b></span>
                    </div>
                    <div className="rd-chips">
                      <span>{ITEM_LABEL[o.item_type]}</span>
                      <span>{o.payment_method === 'mpesa' ? 'M-Pesa' : 'Cash'} on delivery</span>
                      {o.distance_km != null && <span>{o.distance_km} km</span>}
                    </div>
                    {(o.restaurant_id || o.order_kind !== 'send' || o.notes || addr || o.recipient_address || o.recipient_name || o.pickup_contact_phone) && (
                      <div className="rd-info">
                        {o.restaurant_id && <OrderItems orderId={o.id} itemsTotal={o.items_total_kes} />}
                        {o.order_kind === 'shop' && (
                          <p><b>Shop at {o.shop_store}</b> · budget {kes(o.shopping_budget_kes)}<br /><span style={{ whiteSpace: 'pre-wrap' }}>{o.shopping_list}</span><br />If out of stock: {o.shopping_substitution ? SUBST_LABEL[o.shopping_substitution] : 'Call me'}</p>
                        )}
                        {o.order_kind === 'collect' && <p><b>Collect parcel</b>{o.collection_details ? ` · ${o.collection_details}` : ''}</p>}
                        {o.pickup_contact_phone && <p>Pickup contact: <a href={`tel:${o.pickup_contact_phone}`}>{o.pickup_contact_phone}</a></p>}
                        {addr && <p><b>Deliver to:</b> {addr}</p>}
                        {o.recipient_address && <p>Directions: {o.recipient_address}</p>}
                        {(o.recipient_name || o.recipient_phone) && <p>Receiver: {o.recipient_name}{o.recipient_phone && <> · <a href={`tel:${o.recipient_phone}`}>{o.recipient_phone}</a></>}</p>}
                        {o.notes && <p>Note: {o.notes}</p>}
                      </div>
                    )}
                    <div className="rd-acts">
                      <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}`} target="_blank" rel="noreferrer"><Nav /> Navigate</a>
                      {phone && <a className="btn" href={`tel:${phone}`}><Phone /> Call</a>}
                    </div>
                    <button type="button" className="btn primary big block" onClick={() => advance(o)}>
                      {goingToPickup ? 'Picked up' : 'Delivered'}
                    </button>
                  </article>
                );
              })}
            </>
          )}

          {tab === 'new' && (
            <>
              {!online && (
                <div className="rd-empty">
                  <b>You are offline</b>
                  <span>Go online to see new requests.</span>
                  <button type="button" className="btn primary" onClick={toggleOnline}>Go online</button>
                </div>
              )}
              {online && open.length === 0 && <div className="rd-empty"><b>No new requests</b><span>New jobs show up here as soon as they come in.</span></div>}
              {online && open.map((o) => (
                <article key={o.id} className="rd-job rd-req">
                  <header>
                    <span className="rd-no">{ITEM_LABEL[o.item_type]}{o.distance_km != null && <> · {o.distance_km} km</>}</span>
                    <b className="rd-big">{kes(o.fee_kes)}</b>
                  </header>
                  <div className="rd-route">
                    <span className="rd-rail"><i /><b /><i className="sq" /></span>
                    <span className="rd-stops">
                      <span><small>Pickup</small><b>{o.pickup_label}</b></span>
                      <span><small>Drop-off</small><b>{o.drop_label}</b></span>
                    </span>
                  </div>
                  <button type="button" className="btn primary big block" onClick={() => accept(o.id)}>Accept delivery</button>
                </article>
              ))}
            </>
          )}
        </section>
      </div>
    </Shell>
  );
}
