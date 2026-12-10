'use client';

import NotifyToggle from '@/components/NotifyToggle';
import { SUBST_LABEL } from '@/lib/types';
import { addressSummary } from '@/components/AddressFields';
import OrderItems from '@/components/OrderItems';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { distanceKm } from '@/lib/fee';
import { homeFor, ITEM_LABEL, Order, OrderStatus, Profile, RiderLocation, statusLabel } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import { IconBack, IconCheck, IconPhone } from '@/components/Icons';
import type { Pin } from '@/components/MapInner';
import PageSkeleton, { ListSkeleton } from '@/components/Skeleton';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'new', label: 'Requested' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'picked_up', label: 'Picked up' },
  { key: 'delivered', label: 'Delivered' },
];

const PICKUP_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'new', label: 'Order received' },
  { key: 'delivered', label: 'Collected' },
];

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
      ...(order.fulfilment === 'pickup' ? [] : [{ id: 'd', lat: order.drop_lat, lng: order.drop_lng, label: `Drop-off: ${order.drop_label}`, kind: 'drop' as const }]),
    ];
    if (loc && active) out.push({ id: 'r', lat: loc.lat, lng: loc.lng, label: rider?.full_name ?? 'Your rider', kind: 'rider' });
    return out;
  }, [order, loc, active, rider]);

  // Rough arrival estimate: distance to the next stop at about 20 km/h.
  const eta = useMemo(() => {
    if (!order || !loc || !active) return null;
    const to = order.status === 'assigned' ? { lat: order.pickup_lat, lng: order.pickup_lng } : { lat: order.drop_lat, lng: order.drop_lng };
    const km = distanceKm(loc.lat, loc.lng, to.lat, to.lng);
    return { km, min: Math.max(1, Math.round(km * 3)) };
  }, [order, loc, active]);

  async function cancel() {
    const { error: err } = await supabase().from('orders').update({ status: 'cancelled' }).eq('id', orderId);
    if (err) setError(err.message);
    else loadOrder();
  }

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  const isPickup = order?.fulfilment === 'pickup';
  const steps = isPickup ? PICKUP_STEPS : STEPS;
  const stepIndex = order ? (isPickup ? (order.status === 'delivered' ? 1 : 0) : STEPS.findIndex((s) => s.key === order.status)) : -1;
  const initials = (rider?.full_name ?? 'R').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Shell profile={profile} flush>
      {error && <p className="error" role="alert" style={{ padding: 16 }}>{error}</p>}
      {!order && !error && <ListSkeleton rows={2} />}
      {order && (
        <>
          <div className="mapwrap">
            <Map pins={pins} line={order.fulfilment === 'pickup' ? undefined : [[order.pickup_lat, order.pickup_lng], [order.drop_lat, order.drop_lng]]} height="52vh" />
            <Link href={homeFor(profile.role)} className="iconbtn" aria-label="Back" style={{ position: 'absolute', left: 16, top: 16, zIndex: 500 }}>
              <IconBack size={22} color="#0B1220" />
            </Link>
            {eta && (
              <div className="floating" style={{ left: 16, top: 72 }}>
                <div className="muted">Arriving in</div>
                <div className="fnum">{eta.min} min</div>
                <div className="muted">{eta.km.toFixed(1)} km away</div>
              </div>
            )}
          </div>

          <div className="sheet">
            <div className="grip" />
            <div className="row between">
              <h2 style={{ margin: 0 }}>{statusLabel(order)}</h2>
              <span className="badge assigned" style={{ background: '#f1f5f9', color: '#0b1220' }}>Order #{order.id}</span>
            </div>

            {rider && active && (
              <div className="profile">
                <div className="av">{initials}</div>
                <div className="grow">
                  <div style={{ fontWeight: 600 }}>{rider.full_name ?? 'Your rider'}</div>
                  <div className="muted">Your rider</div>
                </div>
                {rider.phone && (
                  <a className="round-btn hot" href={`tel:${rider.phone}`} aria-label="Call rider"><IconPhone size={20} color="#0B1220" /></a>
                )}
              </div>
            )}
            {['new', 'assigned', 'picked_up'].includes(order.status) && profile.role === 'customer' && <NotifyToggle userId={profile.id} variant="banner" />}
            {active && !loc && <p className="muted">Waiting for your rider&apos;s location…</p>}

            {order.status !== 'cancelled' && (
              <div className="stepper" aria-label="Delivery progress">
                {steps.map((s, i) => (
                  <div key={s.key} className={i <= stepIndex ? 'st done' : 'st'}>
                    <span className="dot">{i <= stepIndex && <IconCheck size={14} color="#fff" />}</span>
                    {s.label}
                  </div>
                ))}
              </div>
            )}

            <div className="route">
              <div className="rail"><i /><b /><i className="sq" /></div>
              <div className="grow">
                <div className="muted">{isPickup ? 'Collect from' : 'Pickup'}</div>
                <div className="place">{order.pickup_label}</div>
                {!isPickup && (
                  <>
                    <div style={{ height: 14 }} />
                    <div className="muted">Drop-off</div>
                    <div className="place">{order.drop_label}</div>
                    {addressSummary({ kind: order.drop_kind, building: order.drop_building, floor: order.drop_floor, unit: order.drop_unit }) && <div className="muted">{addressSummary({ kind: order.drop_kind, building: order.drop_building, floor: order.drop_floor, unit: order.drop_unit })}</div>}
                  </>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="muted">Fee</div>
                <div className="big-num" style={{ color: '#c2410c' }}>{isPickup || order.promo_discount_kes > 0 ? 'Free' : `KES ${order.fee_kes}`}</div>
                {order.promo_discount_kes > 0 && <div className="muted">First delivery offer</div>}
                <div className="muted">{order.payment_method === 'mpesa' ? 'M-Pesa' : 'Cash'}</div>
              </div>
            </div>
            <div className="chips">
              <span className="chip light">{ITEM_LABEL[order.item_type]}</span>
              {!isPickup && order.distance_km !== null && <span className="chip light">{order.distance_km} km</span>}
            </div>
            {order.restaurant_id && <OrderItems orderId={order.id} itemsTotal={order.items_total_kes} />}
            {order.order_kind === 'shop' && (
              <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>
                <b>Shopping at {order.shop_store}</b> · budget KES {order.shopping_budget_kes} · shopping fee KES {order.shopping_fee_kes}
                {'\n'}{order.shopping_list}
                {'\n'}If out of stock: {order.shopping_substitution ? SUBST_LABEL[order.shopping_substitution] : 'Call me'}
              </div>
            )}
            {order.order_kind === 'collect' && <p className="muted"><b>Collect parcel</b>{order.collection_details ? ` · ${order.collection_details}` : ''}</p>}
            {order.notes && <p className="muted">Note: {order.notes}</p>}

            {order.status === 'new' && profile.role === 'customer' && (
              <button type="button" className="btn block" style={{ marginTop: 16 }} onClick={cancel}>Cancel request</button>
            )}
          </div>
        </>
      )}
    </Shell>
  );
}
