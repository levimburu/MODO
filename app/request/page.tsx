'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { KITALE_CENTER, PLACES, Place } from '@/lib/places';
import { distanceKm, estimateFee } from '@/lib/fee';
import { ITEM_LABEL, ItemType } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import { IconPin, ITEM_COLOR, ITEM_ICON } from '@/components/Icons';
import type { Pin } from '@/components/MapInner';

type Target = 'pickup' | 'drop';

const SERVICE_RADIUS_KM = 25;

// Looks up a street or area name for a point. Falls back to null if it is slow or blocked.
async function nameFor(lat: number, lng: number): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lng}`,
      { signal: ctrl.signal, headers: { 'Accept-Language': 'en' } },
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const a = json.address ?? {};
    const parts = [a.road ?? a.neighbourhood, a.suburb ?? a.city_district ?? a.town ?? a.city].filter(Boolean);
    return parts.length ? `Near ${parts.join(', ')}` : null;
  } catch {
    return null;
  }
}

export default function RequestPage() {
  const router = useRouter();
  const { profile, error: profileError } = useProfile(['customer']);
  const [pickup, setPickup] = useState<Place | null>(PLACES[0]);
  const [drop, setDrop] = useState<Place | null>(null);
  const [target, setTarget] = useState<Target>('drop');
  const [item, setItem] = useState<ItemType>('parcel');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<'cash' | 'mpesa'>('mpesa');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState<Target | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [phone, setPhone] = useState('');

  // Pre-fill from "Repeat" and from the type tiles on the home screen.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get('type') as ItemType | null;
    if (t && t in ITEM_LABEL) setItem(t);
    const pl = q.get('pl');
    const dl = q.get('dl');
    const pa = Number(q.get('pa'));
    const pg = Number(q.get('pg'));
    const da = Number(q.get('da'));
    const dg = Number(q.get('dg'));
    if (pl && Number.isFinite(pa) && Number.isFinite(pg) && q.get('pa') && q.get('pg')) setPickup({ label: pl, lat: pa, lng: pg });
    if (dl && Number.isFinite(da) && Number.isFinite(dg) && q.get('da') && q.get('dg')) setDrop({ label: dl, lat: da, lng: dg });
  }, []);

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = [];
    if (pickup) out.push({ id: 'p', lat: pickup.lat, lng: pickup.lng, label: `Pickup: ${pickup.label}`, kind: 'pickup' });
    if (drop) out.push({ id: 'd', lat: drop.lat, lng: drop.lng, label: `Drop-off: ${drop.label}`, kind: 'drop' });
    return out;
  }, [pickup, drop]);

  const km = pickup && drop ? distanceKm(pickup.lat, pickup.lng, drop.lat, drop.lng) : null;
  const fee = km !== null ? estimateFee(km) : null;

  const outside = [pickup, drop].some((p) => p && distanceKm(p.lat, p.lng, KITALE_CENTER.lat, KITALE_CENTER.lng) > SERVICE_RADIUS_KM);

  // Sets a point right away, then swaps in a street name when one is found.
  async function placePoint(t: Target, lat: number, lng: number, fallback: string) {
    const setter = t === 'pickup' ? setPickup : setDrop;
    setter({ label: fallback, lat, lng });
    const name = await nameFor(lat, lng);
    if (name) setter((p) => (p && p.lat === lat && p.lng === lng ? { ...p, label: name } : p));
  }

  function pickFromMap(lat: number, lng: number) {
    setLocError(null);
    placePoint(target, lat, lng, 'Pin on map');
  }

  function locateMe(t: Target) {
    setLocError(null);
    if (!('geolocation' in navigator)) {
      setLocError('This browser cannot share your location. Tap the map instead.');
      return;
    }
    setLocating(t);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(null);
        placePoint(t, pos.coords.latitude, pos.coords.longitude, 'My location');
      },
      (err) => {
        setLocating(null);
        setLocError(
          err.code === 1
            ? 'Location is blocked. Allow location for this site in your browser settings, or tap the map.'
            : 'Could not find your location. Try again, or tap the map.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup || !drop) return;
    setBusy(true);
    setError(null);
    // Google sign-ups have no phone yet: save it so the rider can call.
    if (!profile?.phone) {
      const { error: pErr } = await supabase().from('profiles').update({ phone: phone.trim() }).eq('id', profile!.id);
      if (pErr) {
        setBusy(false);
        setError(pErr.message);
        return;
      }
    }
    const { data, error: err } = await supabase()
      .from('orders')
      .insert({
        pickup_label: pickup.label,
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        drop_label: drop.label,
        drop_lat: drop.lat,
        drop_lng: drop.lng,
        item_type: item,
        notes: notes.trim() || null,
        payment_method: payment,
      })
      .select('id')
      .single();
    setBusy(false);
    if (err || !data) {
      setError(err?.message ?? 'Could not place the order');
      return;
    }
    router.push(`/track/${data.id}`);
  }

  // Arriving from the home screen's "current location" row.
  useEffect(() => {
    if (profile && new URLSearchParams(window.location.search).get('loc') === 'pickup') locateMe('pickup');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const placeSelect = (value: Place | null, set: (p: Place | null) => void, id: string) => (
    <select
      id={id}
      value={value && PLACES.some((p) => p.label === value.label) ? value.label : ''}
      onChange={(e) => set(PLACES.find((p) => p.label === e.target.value) ?? null)}
    >
      <option value="">{value ? value.label : 'Choose a place, use your location, or tap the map'}</option>
      {PLACES.map((p) => (
        <option key={p.label} value={p.label}>{p.label}</option>
      ))}
    </select>
  );

  const locateBtn = (t: Target) => (
    <button type="button" className="btn small outline" style={{ marginTop: 8 }} onClick={() => locateMe(t)} disabled={locating !== null}>
      <IconPin size={16} color="#c2410c" />
      {locating === t ? 'Finding you…' : 'Use my current location'}
    </button>
  );

  const types = Object.keys(ITEM_LABEL) as ItemType[];

  return (
    <Shell profile={profile}>
      <h1>Where should we deliver?</h1>
      <form onSubmit={submit}>
        <div className="card">
          <label htmlFor="pickup" style={{ marginTop: 0 }}>Pickup</label>
          {placeSelect(pickup, setPickup, 'pickup')}
          {locateBtn('pickup')}
          <label htmlFor="drop">Drop-off</label>
          {placeSelect(drop, setDrop, 'drop')}
          {locateBtn('drop')}
          {locError && <p className="error" role="alert">{locError}</p>}
          {outside && <p className="error" role="alert">One of these points is more than {SERVICE_RADIUS_KM} km from Kitale town. MODO may not deliver there.</p>}
          <div className="row nowrap" style={{ margin: '14px 0 10px' }}>
            <span className="muted grow">Or tap the map to set:</span>
            <button type="button" className={target === 'pickup' ? 'btn small primary' : 'btn small'} onClick={() => setTarget('pickup')}>Pickup</button>
            <button type="button" className={target === 'drop' ? 'btn small primary' : 'btn small'} onClick={() => setTarget('drop')}>Drop-off</button>
          </div>
          <div className="mapwrap round">
            <Map pins={pins} line={pickup && drop ? [[pickup.lat, pickup.lng], [drop.lat, drop.lng]] : undefined} onPick={pickFromMap} height={280} />
          </div>
        </div>

        <div className="card">
          <h3>What are we sending?</h3>
          <div className="tiles" role="radiogroup" aria-label="Item type">
            {types.map((k) => {
              const Icon = ITEM_ICON[k];
              return (
                <button key={k} type="button" role="radio" aria-checked={item === k} className={item === k ? 'tile sel' : 'tile'} onClick={() => setItem(k)}>
                  <span className={`ic c-${k}`}><Icon size={28} color={ITEM_COLOR[k]} /></span>
                  {ITEM_LABEL[k]}
                </button>
              );
            })}
          </div>
          {!profile.phone && (
            <>
              <label htmlFor="phone">Your phone number</label>
              <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" placeholder="07XX XXX XXX" />
              <p className="muted" style={{ margin: '6px 0 0' }}>So the rider can call you.</p>
            </>
          )}
          <label htmlFor="notes">Notes for the rider (optional)</label>
          <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate colour, who to ask for, call on arrival" />
          <label>How will you pay?</label>
          <div className="row nowrap" role="radiogroup" aria-label="Payment method">
            <button type="button" role="radio" aria-checked={payment === 'mpesa'} className={payment === 'mpesa' ? 'btn primary grow' : 'btn grow'} onClick={() => setPayment('mpesa')}>M-Pesa</button>
            <button type="button" role="radio" aria-checked={payment === 'cash'} className={payment === 'cash' ? 'btn primary grow' : 'btn grow'} onClick={() => setPayment('cash')}>Cash</button>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>You pay the rider when your delivery arrives.</p>
        </div>

        <div className="card dark">
          <div className="row between">
            <div>
              <div className="muted">Estimated fee</div>
              <div className="big-num" style={{ fontSize: 34 }}>{fee !== null ? `KES ${fee}` : '—'}</div>
            </div>
            <div className="muted">{km !== null ? `About ${km.toFixed(1)} km` : 'Pick both places'}</div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn primary big block" type="submit" disabled={busy || !pickup || !drop} style={{ marginTop: 16 }}>
            {busy ? 'Requesting…' : 'Request delivery'}
          </button>
        </div>
      </form>
    </Shell>
  );
}
