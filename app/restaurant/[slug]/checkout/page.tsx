'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { useCart } from '@/lib/cart';
import PlacePicker from '@/components/PlacePicker';
import SavedAddressBar from '@/components/SavedAddressBar';
import AddressFields, { EMPTY_ADDRESS, AddressValue } from '@/components/AddressFields';
import { KITALE_CENTER, PLACES, Place } from '@/lib/places';
import { distanceKm, estimateFee } from '@/lib/fee';
import { useFirstFree } from '@/lib/promo';
import type { MenuItem, Restaurant } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import { IconPin } from '@/components/Icons';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';

const SERVICE_RADIUS_KM = 25;

async function nameFor(lat: number, lng: number): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lng}`, { signal: ctrl.signal, headers: { 'Accept-Language': 'en' } });
    clearTimeout(timer);
    if (!res.ok) return null;
    const a = (await res.json()).address ?? {};
    const parts = [a.road ?? a.neighbourhood, a.suburb ?? a.city_district ?? a.town ?? a.city].filter(Boolean);
    return parts.length ? `Near ${parts.join(', ')}` : null;
  } catch {
    return null;
  }
}

export default function RestaurantCheckout() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { profile, error: profileError } = useProfile(['customer']);
  const cart = useCart(slug);
  const [rest, setRest] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [drop, setDrop] = useState<Place | null>(null);
  const [payment, setPayment] = useState<'cash' | 'mpesa'>('mpesa');
  const [notes, setNotes] = useState('');
  const [addr, setAddr] = useState<AddressValue>(EMPTY_ADDRESS);
  const [phone, setPhone] = useState('');
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'pickup') setMode('pickup');
  }, []);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data: r } = await supabase().from('restaurants').select('*').eq('slug', slug).maybeSingle();
      if (!r) {
        setError('Restaurant not found');
        return;
      }
      setRest(r as Restaurant);
      const { data: m } = await supabase().from('menu_items').select('*').eq('restaurant_id', (r as Restaurant).id).order('sort');
      setMenu((m ?? []) as MenuItem[]);
    })();
  }, [profile, slug]);

  const lines = useMemo(() => menu.filter((i) => cart.qtyOf(i.id) > 0).map((i) => ({ item: i, qty: cart.qtyOf(i.id) })), [menu, cart]);
  const food = lines.reduce((s, l) => s + l.qty * l.item.price_kes, 0);
  const pickup = rest && rest.lat !== null && rest.lng !== null ? { lat: rest.lat, lng: rest.lng } : null;
  const isPickup = mode === 'pickup';
  const km = !isPickup && pickup && drop ? distanceKm(pickup.lat, pickup.lng, drop.lat, drop.lng) : null;
  const fee = isPickup ? 0 : km !== null ? estimateFee(km) : null;
  const firstFree = useFirstFree(profile?.id) && !isPickup;
  const outside = !!drop && distanceKm(drop.lat, drop.lng, KITALE_CENTER.lat, KITALE_CENTER.lng) > SERVICE_RADIUS_KM;
  const needsPhone = !!profile && !profile.phone;
  const ready = lines.length > 0 && (isPickup || !!drop) && fee !== null && (!needsPhone || phone.trim().length >= 9);

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = [];
    if (pickup && rest) out.push({ id: 'p', lat: pickup.lat, lng: pickup.lng, label: `Pickup: ${rest.name}`, kind: 'pickup' });
    if (drop && !isPickup) out.push({ id: 'd', lat: drop.lat, lng: drop.lng, label: `Drop-off: ${drop.label}`, kind: 'drop' });
    return out;
  }, [pickup, rest, drop, isPickup]);

  async function placeDrop(lat: number, lng: number, fallback: string) {
    setDrop({ label: fallback, lat, lng });
    const name = await nameFor(lat, lng);
    if (name) setDrop((p) => (p && p.lat === lat && p.lng === lng ? { ...p, label: name } : p));
  }

  function locateMe() {
    setLocError(null);
    if (!('geolocation' in navigator)) {
      setLocError('This browser cannot share your location. Tap the map instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        placeDrop(pos.coords.latitude, pos.coords.longitude, 'My location');
      },
      (err) => {
        setLocating(false);
        setLocError(err.code === 1 ? 'Location is blocked. Allow it for this site, or tap the map.' : 'Could not find your location. Try again, or tap the map.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rest || !ready) return;
    setBusy(true);
    setError(null);
    if (needsPhone) {
      const { error: pErr } = await supabase().from('profiles').update({ phone: phone.trim() }).eq('id', profile!.id);
      if (pErr) {
        setBusy(false);
        setError(pErr.message);
        return;
      }
    }
    const { data, error: err } = await supabase().rpc('place_restaurant_order', {
      p_restaurant: rest.id,
      p_items: lines.map((l) => ({ id: l.item.id, qty: l.qty })),
      p_drop_label: drop?.label ?? '',
      p_drop_lat: drop?.lat ?? rest.lat ?? 0,
      p_drop_lng: drop?.lng ?? rest.lng ?? 0,
      p_payment: payment,
      p_notes: notes,
      p_recipient_name: '',
      p_recipient_phone: '',
      p_fulfilment: mode,
      p_drop_kind: isPickup ? null : addr.kind,
      p_drop_building: isPickup ? null : addr.building.trim() || null,
      p_drop_floor: isPickup ? null : addr.floor.trim() || null,
      p_drop_unit: isPickup ? null : addr.unit.trim() || null,
      p_drop_directions: isPickup ? null : addr.directions.trim() || null,
    });
    setBusy(false);
    if (err || data === null) {
      setError(err?.message ?? 'Could not place the order');
      return;
    }
    cart.clear();
    router.push(`/track/${data}`);
  }

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  return (
    <Shell profile={profile} bare notabs>
      <form className="co" onSubmit={submit}>
        <header className="co-bar">
          <Link href={`/restaurant/${slug}`} className="co-back" aria-label="Back to menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </Link>
          <h1>Checkout</h1>
        </header>

        <section className="co-sec">
          <h2>Your order{rest ? ` from ${rest.name}` : ''}</h2>
          {lines.length === 0 && <p className="muted">Your cart is empty. <Link href={`/restaurant/${slug}`}>Back to the menu</Link></p>}
          {lines.map(({ item, qty }) => (
            <div key={item.id} className="rs-item" style={{ borderBottom: '1px solid #f1f3f6' }}>
              <div className="rs-itxt"><b>{item.name}</b><span className="rs-price">KES {item.price_kes * qty}</span></div>
              <div className="rs-step">
                <button type="button" onClick={() => cart.setQty(item.id, qty - 1)} aria-label={`Remove one ${item.name}`}>−</button>
                <b>{qty}</b>
                <button type="button" onClick={() => cart.setQty(item.id, qty + 1)} aria-label={`Add one more ${item.name}`}>+</button>
              </div>
            </div>
          ))}
          <label htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="No onions, call when you arrive" />
        </section>

        <div className="rs-seg co-seg" role="tablist" aria-label="Order type">
          <button type="button" role="tab" aria-selected={!isPickup} className={!isPickup ? 'on' : ''} onClick={() => setMode('delivery')}>Delivery</button>
          <button type="button" role="tab" aria-selected={isPickup} className={isPickup ? 'on' : ''} onClick={() => setMode('pickup')}>Pickup</button>
        </div>

        {isPickup && rest && (
          <section className="co-sec">
            <h2>Pick up at</h2>
            <div className="co-map">
              <Map pins={pins} height={170} />
            </div>
            <div className="co-panel" style={{ marginTop: 8 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>{rest.name}</p>
              <p className="co-hint" style={{ margin: '4px 0 0' }}>{rest.address ?? 'Kitale'} · ready in about {rest.prep_min} min</p>
            </div>
          </section>
        )}

        {!isPickup && (
        <section className="co-sec">
          <h2>Where to?</h2>
          <div className="co-map">
            <Map pins={pins} line={pickup && drop ? [[pickup.lat, pickup.lng], [drop.lat, drop.lng]] : undefined} onPick={(lat, lng) => { setLocError(null); placeDrop(lat, lng, 'Pin on map'); }} height={190} />
          </div>
          {profile && <SavedAddressBar userId={profile.id} drop={drop} addr={addr} onUse={(pl, ad) => { setDrop(pl); setAddr(ad); setLocError(null); }} />}
          <div className="co-panel" style={{ marginTop: 8 }}>
            <p style={{ margin: '0 0 8px', fontWeight: 700 }}>{drop ? drop.label : <span style={{ color: '#a16207' }}>No address set</span>}</p>
            <button type="button" className="co-locate" onClick={locateMe} disabled={locating}>
              <IconPin size={18} color="#c2410c" />
              {locating ? 'Finding you…' : 'Use my current location'}
            </button>
            <PlacePicker groups={[{ title: 'Around Kitale', places: PLACES }]} value={drop} onSelect={(p) => setDrop(p)} title="Where to?" />
            <p className="co-hint">You can also tap the map to drop a pin.</p>
            {locError && <p className="error" role="alert">{locError}</p>}
            {outside && <p className="error" role="alert">This place is more than {SERVICE_RADIUS_KM} km from Kitale town. MODO may not deliver there.</p>}
          </div>
          <h2 style={{ marginTop: 14 }}>Address details</h2>
          <AddressFields value={addr} onChange={setAddr} idPrefix="ck" onUseLocation={locateMe} />
        </section>
        )}

        <section className="co-sec">
          <h2>Payment method</h2>
          <div className="co-panel" role="radiogroup" aria-label="Payment method" style={{ margin: 0 }}>
            <button type="button" role="radio" aria-checked={payment === 'mpesa'} className={payment === 'mpesa' ? 'co-choice on' : 'co-choice'} onClick={() => setPayment('mpesa')}>M-Pesa</button>
            <button type="button" role="radio" aria-checked={payment === 'cash'} className={payment === 'cash' ? 'co-choice on' : 'co-choice'} onClick={() => setPayment('cash')} style={{ marginBottom: 0 }}>Cash</button>
          </div>
          {needsPhone && (
            <div className="co-panel" style={{ marginTop: 8 }}>
              <label htmlFor="phone">Your phone number</label>
              <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" placeholder="07XX XXX XXX" />
              <p className="co-hint">{isPickup ? 'So the restaurant can reach you.' : 'So the rider can call you.'}</p>
            </div>
          )}
        </section>

        <section className="co-sum">
          <h2>Summary</h2>
          <div className="co-line"><span>Food</span><b>KES {food}</b></div>
          <div className="co-line"><span>{isPickup ? 'Pickup' : `Delivery${km !== null ? ` · ${km.toFixed(1)} km` : ''}${firstFree ? ' · first delivery free' : ''}`}</span><b>{isPickup ? 'Free' : fee !== null ? (firstFree ? <><s style={{ color: '#94a3b8', fontWeight: 600 }}>KES {fee}</s> Free</> : `KES ${fee}`) : '-'}</b></div>
          <div className="co-line total"><span>Total to pay</span><b>{fee !== null ? `KES ${food + (firstFree ? 0 : fee)}` : '-'}</b></div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="co-pay" type="submit" disabled={busy || !ready}>
            {busy ? 'Placing order…' : !isPickup && !drop ? 'Set where to deliver' : 'Place order'}
          </button>
        </section>
      </form>
    </Shell>
  );
}
