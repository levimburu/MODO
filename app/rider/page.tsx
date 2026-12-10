'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';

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
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <Shell profile={profile}>
      <div className="row between">
        <h1>Hello, {profile.full_name ?? 'rider'}</h1>
        <button type="button" className={online ? 'btn dark' : 'btn primary'} onClick={toggleOnline} aria-pressed={online}>
          {online ? 'Online. Tap to go offline' : 'Go online'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <Map pins={pins} height={280} />

      <h2 style={{ marginTop: 24 }}>My deliveries</h2>
      {mine.length === 0 && <div className="card empty">No active deliveries.</div>}
      {mine.map((o) => (
        <div key={o.id} className="card">
          <div className="row between">
            <strong>#{o.id} · {o.pickup_label} to {o.drop_label}</strong>
            <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
          </div>
          <div className="muted">{ITEM_LABEL[o.item_type]} · KES {o.fee_kes} · {o.payment_method === 'mpesa' ? 'M-Pesa' : 'Cash'} on delivery</div>
          {o.notes && <div className="muted">Note: {o.notes}</div>}
          <button type="button" className="btn primary" style={{ marginTop: 12, width: '100%' }} onClick={() => advance(o)}>
            {o.status === 'assigned' ? 'Picked up' : 'Delivered'}
          </button>
        </div>
      ))}

      <h2 style={{ marginTop: 24 }}>New requests</h2>
      {!online && <div className="card empty">Go online to see new requests.</div>}
      {online && open.length === 0 && <div className="card empty">No new requests right now.</div>}
      {online &&
        open.map((o) => (
          <div key={o.id} className="card dark">
            <div className="row between">
              <strong>{o.pickup_label} to {o.drop_label}</strong>
              <strong style={{ color: 'var(--orange)', fontSize: 22 }}>KES {o.fee_kes}</strong>
            </div>
            <div className="muted" style={{ color: '#94a3b8' }}>{ITEM_LABEL[o.item_type]} · {o.distance_km} km</div>
            <button type="button" className="btn primary" style={{ marginTop: 12, width: '100%' }} onClick={() => accept(o.id)}>
              Accept delivery
            </button>
          </div>
        ))}
    </Shell>
  );
}
