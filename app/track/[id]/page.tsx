'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, OrderStatus, Profile, RiderLocation, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';

const STEPS: OrderStatus[] = ['new', 'assigned', 'picked_up', 'delivered'];

export default function TrackPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  const { profile, error: profileError } = useProfile();
  const [order, setOrder] = useState<Order | null>(null);
  const [rider, setRider] = useState<Pick<Profile, 'full_name' | 'phone'> | null>(null);
  const [loc, setLoc] = useState<RiderLocation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    const { data, error: err } = await supabase().from('orders').select('*').eq('id', orderId).single();
    if (err) setError(err.message);
    else setOrder(data as Order);
  }, [orderId]);

  useEffect(() => {
    if (!profile) return;
    loadOrder();
    const ch = supabase()
      .channel(`order-${orderId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` }, () => loadOrder())
      .subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [profile, orderId, loadOrder]);

  const riderId = order?.rider_id ?? null;
  const active = order?.status === 'assigned' || order?.status === 'picked_up';

  useEffect(() => {
    if (!riderId) {
      setRider(null);
      setLoc(null);
      return;
    }
    supabase().from('profiles').select('full_name, phone').eq('id', riderId).single().then(({ data }) => setRider(data));
    if (!active) {
      setLoc(null);
      return;
    }
    supabase().from('rider_locations').select('*').eq('rider_id', riderId).maybeSingle().then(({ data }) => setLoc(data as RiderLocation | null));
    const ch = supabase()
      .channel(`rider-${riderId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rider_locations', filter: `rider_id=eq.${riderId}` }, (payload) => {
        if (payload.new && 'lat' in payload.new) setLoc(payload.new as RiderLocation);
      })
      .subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [riderId, active]);

  const pins = useMemo<Pin[]>(() => {
    if (!order) return [];
    const out: Pin[] = [
      { id: 'p', lat: order.pickup_lat, lng: order.pickup_lng, label: `Pickup: ${order.pickup_label}`, kind: 'pickup' },
      { id: 'd', lat: order.drop_lat, lng: order.drop_lng, label: `Drop-off: ${order.drop_label}`, kind: 'drop' },
    ];
    if (loc && active) out.push({ id: 'r', lat: loc.lat, lng: loc.lng, label: rider?.full_name ?? 'Your rider', kind: 'rider' });
    return out;
  }, [order, loc, active, rider]);

  async function cancel() {
    const { error: err } = await supabase().from('orders').update({ status: 'cancelled' }).eq('id', orderId);
    if (err) setError(err.message);
    else loadOrder();
  }

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const stepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <Shell profile={profile}>
      {error && <p className="error" role="alert">{error}</p>}
      {!order && !error && <p className="muted">Loading…</p>}
      {order && (
        <>
          <div className="row between">
            <h1>Order #{order.id}</h1>
            <span className={`badge ${order.status}`}>{STATUS_LABEL[order.status]}</span>
          </div>
          <Map pins={pins} line={[[order.pickup_lat, order.pickup_lng], [order.drop_lat, order.drop_lng]]} height={360} />
          {order.status !== 'cancelled' && (
            <div className="steps" aria-label="Delivery progress">
              {STEPS.map((s, i) => (
                <div key={s} className={i <= stepIndex ? 'step done' : 'step'}>
                  <i />
                  {s === 'new' ? 'Requested' : s === 'assigned' ? 'Rider assigned' : s === 'picked_up' ? 'Picked up' : 'Delivered'}
                </div>
              ))}
            </div>
          )}
          <div className="card" style={{ marginTop: 16 }}>
            <div className="grid2">
              <div><div className="muted">Pickup</div><strong>{order.pickup_label}</strong></div>
              <div><div className="muted">Drop-off</div><strong>{order.drop_label}</strong></div>
              <div><div className="muted">Item</div><strong>{ITEM_LABEL[order.item_type]}</strong></div>
              <div><div className="muted">Fee ({order.payment_method === 'mpesa' ? 'M-Pesa' : 'cash'} on delivery)</div><strong>KES {order.fee_kes}</strong></div>
            </div>
            {order.notes && <p className="muted" style={{ marginBottom: 0 }}>Note: {order.notes}</p>}
          </div>
          {rider && active && (
            <div className="card row between">
              <div><div className="muted">Your rider</div><strong>{rider.full_name ?? 'Rider'}</strong></div>
              {rider.phone && <a className="btn primary" href={`tel:${rider.phone}`}>Call rider</a>}
            </div>
          )}
          {active && !loc && <p className="muted">Waiting for your rider&apos;s location…</p>}
          {order.status === 'new' && profile.role === 'customer' && (
            <button type="button" className="btn" onClick={cancel}>Cancel request</button>
          )}
        </>
      )}
    </Shell>
  );
}
