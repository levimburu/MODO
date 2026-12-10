'use client';

import { SUBST_LABEL } from '@/lib/types';
import { addressSummary } from '@/components/AddressFields';
import OrderItems from '@/components/OrderItems';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';

export default function RiderPage() {
  const { profile, error: profileError } = useProfile(['rider']);
  const [online, setOnline] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastSent = useRef(0);

  useEffect(() => {
    if (profile) setOnline(profile.is_online);
  }, [profile]);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase()
      .from('orders')
      .select('*')
      .in('status', ['new', 'assigned', 'picked_up'])
      .order('created_at', { ascending: true });
    if (err) setError(err.message);
    else setOrders(data as Order[]);
  }, []);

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

  const initials = (profile.full_name ?? 'R').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Shell profile={profile} flush>
      <div className="mapwrap">
        <Map pins={pins} height={360} />
        <div className="floating row nowrap" style={{ left: 16, top: 16, padding: '6px 16px 6px 6px', borderRadius: 999, gap: 10 }}>
          <div className="av" style={{ width: 40, height: 40, borderRadius: '50%', background: '#0B1220', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{initials}</div>
          <div><div className="muted" style={{ fontSize: 12, lineHeight: 1.1 }}>Rider</div><strong>{profile.full_name ?? 'Rider'}</strong></div>
        </div>
        <button type="button" className={online ? 'toggle on' : 'toggle off'} aria-pressed={online} onClick={toggleOnline} style={{ position: 'absolute', right: 16, top: 16, zIndex: 500 }}>
          {online ? 'Online' : 'Offline'}
          <span className="knob"><i /></span>
        </button>
      </div>

      <div className="sheet dark" style={{ minHeight: 420 }}>
        <div className="grip" />
        {error && <p className="error" role="alert">{error}</p>}

        <h2 style={{ marginTop: 4 }}>My deliveries</h2>
        {mine.length === 0 && <p className="muted">No active deliveries.</p>}
        {mine.map((o) => (
          <div key={o.id} style={{ marginBottom: 18 }}>
            <div className="row between">
              <span className="chip" style={{ background: '#f97316', color: '#0b1220', fontWeight: 700 }}>Order #{o.id}</span>
              <span className="muted">{STATUS_LABEL[o.status]}</span>
            </div>
            <div className="route">
              <div className="rail"><i /><b /><i className="sq" /></div>
              <div className="grow">
                <div className="muted">Pickup</div>
                <div className="place">{o.pickup_label}</div>
                <div style={{ height: 14 }} />
                <div className="muted">Drop-off</div>
                <div className="place">{o.drop_label}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="muted">You earn</div>
                <div className="big-num">KES {o.fee_kes}</div>
              </div>
            </div>
            <div className="chips">
              <span className="chip">{ITEM_LABEL[o.item_type]}</span>
              <span className="chip">{o.payment_method === 'mpesa' ? 'M-Pesa' : 'Cash'} on delivery</span>
            </div>
            {o.restaurant_id && <OrderItems orderId={o.id} itemsTotal={o.items_total_kes} />}
            {o.order_kind === 'shop' && (
              <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>
                <b>Shop at {o.shop_store}</b> · budget KES {o.shopping_budget_kes}
                {'\n'}{o.shopping_list}
                {'\n'}If out of stock: {o.shopping_substitution ? SUBST_LABEL[o.shopping_substitution] : 'Call me'}
              </div>
            )}
            {o.order_kind === 'collect' && <p className="muted"><b>Collect parcel</b>{o.collection_details ? ` · ${o.collection_details}` : ''}</p>}
            {o.pickup_contact_phone && <p className="muted">Pickup contact: <a href={`tel:${o.pickup_contact_phone}`} style={{ color: 'inherit' }}>{o.pickup_contact_phone}</a></p>}
            {o.notes && <p className="muted">Note: {o.notes}</p>}
            {addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit }) && <p className="muted"><b>Deliver to:</b> {addressSummary({ kind: o.drop_kind, building: o.drop_building, floor: o.drop_floor, unit: o.drop_unit })}</p>}
            {o.recipient_address && <p className="muted">Directions: {o.recipient_address}</p>}
            {(o.recipient_name || o.recipient_phone) && (
              <p className="muted">Receiver: {o.recipient_name}{o.recipient_phone && <> · <a href={`tel:${o.recipient_phone}`} style={{ color: 'inherit' }}>{o.recipient_phone}</a></>}</p>
            )}
            <button type="button" className="btn primary big block" style={{ marginTop: 14 }} onClick={() => advance(o)}>
              {o.status === 'assigned' ? 'Picked up' : 'Delivered'}
            </button>
          </div>
        ))}

        <h2 style={{ marginTop: 24 }}>New requests</h2>
        {!online && <p className="muted">Go online to see new requests.</p>}
        {online && open.length === 0 && <p className="muted">No new requests right now.</p>}
        {online &&
          open.map((o) => (
            <div key={o.id} style={{ background: '#1e293b', borderRadius: 20, padding: 16, marginBottom: 12 }}>
              <div className="row between nowrap">
                <div className="grow">
                  <div className="place" style={{ fontWeight: 700, fontSize: 18 }}>{o.pickup_label} to {o.drop_label}</div>
                  <div className="muted">{ITEM_LABEL[o.item_type]} · {o.distance_km} km</div>
                </div>
                <div className="big-num">KES {o.fee_kes}</div>
              </div>
              <div className="row nowrap" style={{ marginTop: 12 }}>
                <button type="button" className="btn primary block" onClick={() => accept(o.id)}>Accept delivery</button>
              </div>
            </div>
          ))}
      </div>
    </Shell>
  );
}
