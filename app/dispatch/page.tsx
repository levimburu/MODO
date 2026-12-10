'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, Profile, RiderLocation, statusLabel } from '@/lib/types';
import { addressSummary } from '@/components/AddressFields';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';
import type { PointRow } from '@/lib/points';

type Filter = 'new' | 'active' | 'done' | 'all';

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`;
}

export default function DispatchPage() {
  const { profile, error: profileError } = useProfile(['dispatcher']);
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<Profile[]>([]);
  const [locs, setLocs] = useState<RiderLocation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('new');
  const [q, setQ] = useState('');
  const [pts, setPts] = useState<Record<string, number>>({});
  const [bonusFor, setBonusFor] = useState<string | null>(null);
  const [bonusN, setBonusN] = useState('');
  const [bonusNote, setBonusNote] = useState('');

  const load = useCallback(async () => {
    const [o, r, l, pr] = await Promise.all([
      supabase().from('orders').select('*').order('created_at', { ascending: false }).limit(60),
      supabase().from('profiles').select('id, full_name, phone, role, is_online').eq('role', 'rider'),
      supabase().from('rider_locations').select('*'),
      supabase().from('rider_points').select('rider_id, points'),
    ]);
    if (pr.data) {
      const m: Record<string, number> = {};
      (pr.data as Pick<PointRow, 'rider_id' | 'points'>[]).forEach((x) => (m[x.rider_id] = (m[x.rider_id] ?? 0) + x.points));
      setPts(m);
    }
    const firstError = o.error ?? r.error ?? l.error;
    if (firstError) setError(firstError.message);
    if (o.data) setOrders(o.data as Order[]);
    if (r.data) setRiders(r.data as Profile[]);
    if (l.data) setLocs(l.data as RiderLocation[]);
  }, []);

  useEffect(() => {
    if (!profile) return;
    load();
    const ch = supabase()
      .channel('dispatch')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rider_locations' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => load())
      .subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [profile, load]);

  async function assign(orderId: number, riderId: string) {
    if (!riderId) return;
    setError(null);
    const { error: err } = await supabase().from('orders').update({ rider_id: riderId, status: 'assigned' }).eq('id', orderId);
    if (err) setError(err.message);
    load();
  }

  async function collected(orderId: number) {
    const { error: err } = await supabase().from('orders').update({ status: 'delivered' }).eq('id', orderId);
    if (err) setError(err.message);
    load();
  }

  async function giveBonus(riderId: string) {
    const n = parseInt(bonusN, 10);
    if (!n || n < 1 || n > 1000) { setError('Enter bonus points between 1 and 1000.'); return; }
    setError(null);
    const { error: err } = await supabase().from('rider_points').insert({ rider_id: riderId, points: n, reason: 'bonus', note: bonusNote.trim() || null });
    if (err) setError(err.message);
    else { setBonusFor(null); setBonusN(''); setBonusNote(''); }
    load();
  }

  async function cancel(orderId: number) {
    const { error: err } = await supabase().from('orders').update({ status: 'cancelled' }).eq('id', orderId);
    if (err) setError(err.message);
    load();
  }

  const riderName = useMemo(() => {
    const m: Record<string, string> = {};
    riders.forEach((r) => (m[r.id] = r.full_name ?? 'Rider'));
    return m;
  }, [riders]);

  const activeOrders = orders.filter((o) => ['new', 'assigned', 'picked_up'].includes(o.status) && o.fulfilment !== 'pickup');
  const today = new Date().toDateString();
  const counts = {
    new: orders.filter((o) => o.status === 'new').length,
    assigned: orders.filter((o) => o.status === 'assigned').length,
    picked_up: orders.filter((o) => o.status === 'picked_up').length,
    delivered: orders.filter((o) => o.status === 'delivered' && new Date(o.created_at).toDateString() === today).length,
  };
  const jobsOf = (id: string) => orders.filter((o) => o.rider_id === id && ['assigned', 'picked_up'].includes(o.status)).length;

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase().replace('#', '');
    return orders.filter((o) => {
      if (filter === 'new' && o.status !== 'new') return false;
      if (filter === 'active' && !['assigned', 'picked_up'].includes(o.status)) return false;
      if (filter === 'done' && !['delivered', 'cancelled'].includes(o.status)) return false;
      if (!t) return true;
      return String(o.id) === t || o.pickup_label.toLowerCase().includes(t) || o.drop_label.toLowerCase().includes(t) || (o.rider_id ? (riderName[o.rider_id] ?? '').toLowerCase().includes(t) : false);
    });
  }, [orders, filter, q, riderName]);

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = [];
    activeOrders.forEach((o) => {
      out.push({ id: `p${o.id}`, lat: o.pickup_lat, lng: o.pickup_lng, label: `#${o.id} pickup`, kind: 'pickup' });
      out.push({ id: `d${o.id}`, lat: o.drop_lat, lng: o.drop_lng, label: `#${o.id} drop-off`, kind: 'drop' });
    });
    locs.forEach((l) => out.push({ id: `r${l.rider_id}`, lat: l.lat, lng: l.lng, label: riderName[l.rider_id] ?? 'Rider', kind: 'rider' }));
    return out;
  }, [activeOrders, locs, riderName]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  const online = riders.filter((r) => r.is_online).length;
  const tiles: { label: string; n: number; tone: string }[] = [
    { label: 'Needs a rider', n: counts.new, tone: 'amber' },
    { label: 'Assigned', n: counts.assigned, tone: 'blue' },
    { label: 'On the way', n: counts.picked_up, tone: 'teal' },
    { label: 'Delivered today', n: counts.delivered, tone: 'green' },
  ];
  const tabs: { id: Filter; label: string; n?: number }[] = [
    { id: 'new', label: 'Needs a rider', n: counts.new },
    { id: 'active', label: 'Active', n: counts.assigned + counts.picked_up },
    { id: 'done', label: 'Done' },
    { id: 'all', label: 'All' },
  ];

  return (
    <Shell profile={profile} wide>
      <div className="dp">
        <div className="dp-head">
          <div>
            <h1>Dispatch</h1>
            <p>{online} of {riders.length} rider{riders.length === 1 ? '' : 's'} online</p>
          </div>
        </div>
        {error && <p className="error" role="alert">{error}</p>}

        <div className="dp-tiles">
          {tiles.map((t) => (
            <div key={t.label} className={`dp-tile ${t.tone}`}><i aria-hidden="true" /><small>{t.label}</small><b>{t.n}</b></div>
          ))}
        </div>

        <div className="dp-grid">
          <section className="dp-main">
            <div className="dp-tools">
              <div className="dp-tabs" role="tablist" aria-label="Orders">
                {tabs.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={filter === t.id} className={filter === t.id ? 'on' : ''} onClick={() => setFilter(t.id)}>
                    {t.label}{t.n ? <em>{t.n}</em> : null}
                  </button>
                ))}
              </div>
              <label className="dp-search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order, place or rider" aria-label="Search orders" />
              </label>
            </div>

            {shown.length === 0 && <div className="dp-empty">{orders.length === 0 ? 'No orders yet.' : 'No orders in this view.'}</div>}

            {shown.map((o) => {
              const addr = addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit });
              const pickupOrder = o.fulfilment === 'pickup';
              return (
                <article key={o.id} className="dp-order">
                  <header>
                    <Link href={`/track/${o.id}`} className="dp-id">#{o.id}</Link>
                    <span className="dp-time">{ago(o.created_at)}</span>
                    <span className={`badge ${o.status}`}>{statusLabel(o)}</span>
                  </header>
                  <div className="dp-route">
                    <span className="dp-rail"><i /><b /><i className="sq" /></span>
                    <span className="dp-stops">
                      <span><small>Pickup</small><b>{o.pickup_label}</b></span>
                      <span><small>Drop-off</small><b>{o.drop_label}</b>{(addr || o.recipient_address) && <em>{addr}{addr && o.recipient_address ? ' · ' : ''}{o.recipient_address}</em>}</span>
                    </span>
                    <span className="dp-fee"><small>{pickupOrder ? 'Customer pickup' : 'Fee'}</small><b>{pickupOrder ? 'Free' : `KES ${o.fee_kes ?? 0}`}</b></span>
                  </div>
                  <div className="dp-chips">
                    <span>{ITEM_LABEL[o.item_type]}</span>
                    {o.order_kind === 'shop' && <span>Shop · KES {o.shopping_budget_kes}</span>}
                    {o.order_kind === 'collect' && <span>Collect parcel</span>}
                    {o.restaurant_id && <span>Restaurant order</span>}
                    <span>{o.payment_method === 'mpesa' ? 'M-Pesa' : 'Cash'}</span>
                    {o.distance_km != null && <span>{o.distance_km} km</span>}
                    {o.promo_discount_kes > 0 && <span>Free for customer (first delivery)</span>}
                  </div>
                  {o.order_kind === 'shop' && o.shopping_list && <p className="dp-note"><b>List:</b> {o.shopping_list}</p>}
                  {o.order_kind === 'collect' && o.collection_details && <p className="dp-note"><b>Collect:</b> {o.collection_details}{o.pickup_contact_phone ? ` · ${o.pickup_contact_phone}` : ''}</p>}
                  <footer>
                    <span className="dp-rider">
                      {pickupOrder ? 'No rider needed' : o.status === 'new' ? (
                        <select aria-label={`Assign rider to order ${o.id}`} defaultValue="" onChange={(e) => assign(o.id, e.target.value)}>
                          <option value="">Assign a rider…</option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id}>{(r.full_name ?? 'Rider') + (r.is_online ? '' : ' (offline)')}</option>
                          ))}
                        </select>
                      ) : o.rider_id ? <>Rider: <b>{riderName[o.rider_id] ?? 'Rider'}</b></> : '—'}
                    </span>
                    <span className="dp-acts">
                      {pickupOrder && o.status === 'new' && <button type="button" className="btn small primary" onClick={() => collected(o.id)}>Mark collected</button>}
                      {['new', 'assigned'].includes(o.status) && <button type="button" className="btn small" onClick={() => cancel(o.id)}>Cancel</button>}
                    </span>
                  </footer>
                </article>
              );
            })}
          </section>

          <aside className="dp-side">
            <div className="dp-map"><Map pins={pins} height={380} /></div>
            <div className="dp-card">
              <h3>Riders</h3>
              {riders.length === 0 && <p className="muted">No riders yet.</p>}
              {riders.map((r) => (
                <div key={r.id} className="dp-rwrap">
                  <div className="dp-rrow">
                    <span className={r.is_online ? 'dp-dot on' : 'dp-dot'} aria-hidden="true" />
                    <span className="dp-rn"><b>{r.full_name ?? 'Rider'}</b><small>{r.is_online ? 'Online' : 'Offline'}{r.phone ? ` · ${r.phone}` : ''}</small></span>
                    <span className="dp-jobs">{jobsOf(r.id)} active</span>
                    <button type="button" className="dp-pts" aria-label={`Give bonus points to ${r.full_name ?? 'rider'}`} onClick={() => setBonusFor(bonusFor === r.id ? null : r.id)}>★ {(pts[r.id] ?? 0).toLocaleString('en-KE')}</button>
                  </div>
                  {bonusFor === r.id && (
                    <div className="dp-bonus">
                      <input type="number" inputMode="numeric" min={1} max={1000} value={bonusN} onChange={(e) => setBonusN(e.target.value)} placeholder="Points" aria-label="Bonus points" />
                      <input value={bonusNote} onChange={(e) => setBonusNote(e.target.value)} placeholder="Reason (optional)" aria-label="Reason" maxLength={60} />
                      <button type="button" className="btn small primary" onClick={() => giveBonus(r.id)}>Give</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
