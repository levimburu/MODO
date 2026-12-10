'use client';

import { addressSummary } from '@/components/AddressFields';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { Order, Profile, RiderLocation, statusLabel } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';

export default function DispatchPage() {
  const { profile, error: profileError } = useProfile(['dispatcher']);
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<Profile[]>([]);
  const [locs, setLocs] = useState<RiderLocation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [o, r, l] = await Promise.all([
      supabase().from('orders').select('*').order('created_at', { ascending: false }).limit(60),
      supabase().from('profiles').select('id, full_name, phone, role, is_online').eq('role', 'rider'),
      supabase().from('rider_locations').select('*'),
    ]);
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
  const counts = {
    new: orders.filter((o) => o.status === 'new').length,
    assigned: orders.filter((o) => o.status === 'assigned').length,
    picked_up: orders.filter((o) => o.status === 'picked_up').length,
    delivered: orders.filter((o) => o.status === 'delivered' && new Date(o.created_at).toDateString() === new Date().toDateString()).length,
  };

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

  const tile = (label: string, n: number) => (
    <div className="stat">
      <div className="muted">{label}</div>
      <div className="n">{n}</div>
    </div>
  );

  return (
    <Shell profile={profile} wide>
      <h1>Dispatch</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row" style={{ marginBottom: 16, alignItems: 'stretch' }}>
        {tile('New', counts.new)}
        {tile('Assigned', counts.assigned)}
        {tile('On the way', counts.picked_up)}
        {tile('Delivered today', counts.delivered)}
      </div>

      <div className="dgrid">
        <div>
          <div className="tablewrap">
            <table>
              <thead>
                <tr><th scope="col">Order</th><th scope="col">Route</th><th scope="col">Rider</th><th scope="col">Status</th><th scope="col">Fee</th><th scope="col">Action</th></tr>
              </thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan={6} className="empty">No orders yet.</td></tr>}
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/track/${o.id}`}>#{o.id}</Link></td>
                    <td>{o.pickup_label} to {o.drop_label}{addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit }) && <small style={{ display: 'block', color: '#64748b' }}>{addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit })}{o.recipient_address ? ` · ${o.recipient_address}` : ''}</small>}{o.order_kind === 'shop' && <small style={{ display: 'block', color: '#64748b', whiteSpace: 'pre-wrap' }}>Shop: KES {o.shopping_budget_kes} budget · {o.shopping_list}</small>}{o.order_kind === 'collect' && <small style={{ display: 'block', color: '#64748b' }}>Collect: {o.collection_details}{o.pickup_contact_phone ? ` · ${o.pickup_contact_phone}` : ''}</small>}</td>
                    <td>
                      {o.fulfilment === 'pickup' ? 'Customer pickup' : o.status === 'new' ? (
                        <select aria-label={`Assign rider to order ${o.id}`} defaultValue="" onChange={(e) => assign(o.id, e.target.value)} style={{ minHeight: 40 }}>
                          <option value="">Assign…</option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id}>{(r.full_name ?? 'Rider') + (r.is_online ? '' : ' (offline)')}</option>
                          ))}
                        </select>
                      ) : o.rider_id ? riderName[o.rider_id] ?? 'Rider' : '—'}
                    </td>
                    <td><span className={`badge ${o.status}`}>{statusLabel(o)}</span></td>
                    <td>{o.fulfilment === 'pickup' ? 'Free' : `KES ${o.fee_kes}`}</td>
                    <td>
                      {o.fulfilment === 'pickup' && o.status === 'new' && <button type="button" className="btn small" onClick={() => collected(o.id)}>Mark collected</button>}{' '}
                      {['new', 'assigned'].includes(o.status) && <button type="button" className="btn small" onClick={() => cancel(o.id)}>Cancel</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div className="mapwrap round"><Map pins={pins} height={420} /></div>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Riders</h3>
            {riders.length === 0 && <p className="muted">No riders yet. Promote a user to rider in SQL (see README).</p>}
            {riders.map((r) => (
              <div key={r.id} className="row between" style={{ padding: '6px 0' }}>
                <span>{r.full_name ?? 'Rider'}</span>
                <span className={`badge ${r.is_online ? 'delivered' : 'cancelled'}`}>{r.is_online ? 'Online' : 'Offline'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
