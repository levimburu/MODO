'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ALL_PLACES, KITALE_CENTER, PICKUP_POINTS, PLACES, Place } from '@/lib/places';
import { distanceKm, estimateFee } from '@/lib/fee';
import { ITEM_LABEL, ItemType } from '@/lib/types';
import AddressFields, { addressSummary, EMPTY_ADDRESS, AddressValue } from '@/components/AddressFields';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import { IconPin, ITEM_COLOR, ITEM_ICON } from '@/components/Icons';
import type { Pin } from '@/components/MapInner';
import PageSkeleton from '@/components/Skeleton';

type Target = 'pickup' | 'drop';
type Section = 'address' | 'collect' | 'order' | 'pickup' | 'drop' | 'someone' | 'pay' | null;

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

const Chevron = ({ open }: { open: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
const WalletIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 10h18M16 15h2" /></svg>
);
const GiftIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="2" /><path d="M3 13h18M12 9v11M12 9c-3 0-4-4-1.5-4S12 9 12 9zm0 0c3 0 4-4 1.5-4S12 9 12 9z" /></svg>
);
const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
);

export default function RequestPage() {
  const router = useRouter();
  const { profile, error: profileError } = useProfile(['customer']);
  const [pickup, setPickup] = useState<Place | null>(PLACES[0]);
  const [drop, setDrop] = useState<Place | null>(null);
  const [open, setOpen] = useState<Section>(null);
  const [item, setItem] = useState<ItemType>('parcel');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<'cash' | 'mpesa'>('mpesa');
  const [recName, setRecName] = useState('');
  const [recPhone, setRecPhone] = useState('');
  const [addr, setAddr] = useState<AddressValue>(EMPTY_ADDRESS);
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState<'send' | 'collect'>('send');
  const [colCode, setColCode] = useState('');
  const [colName, setColName] = useState('');
  const [pickPhone, setPickPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState<Target | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  // Pre-fill from "Repeat" and from the category bubbles on the home screen.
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

  // A tap on the map sets whichever place row is open; Where to? when none is.
  function pickFromMap(lat: number, lng: number) {
    setLocError(null);
    const t: Target = open === 'pickup' ? 'pickup' : 'drop';
    if (open !== 'pickup' && open !== 'drop') setOpen('drop');
    placePoint(t, lat, lng, 'Pin on map');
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

  // Arriving from the home screen's "current location" pill.
  useEffect(() => {
    if (profile && new URLSearchParams(window.location.search).get('loc') === 'pickup') locateMe('pickup');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const needsPhone = !!profile && !profile.phone;
  const collect = mode === 'collect';
  const ready = !!pickup && !!drop && (!collect || colCode.trim().length > 0) && (!needsPhone || phone.trim().length >= 9);

  function switchMode(m: 'send' | 'collect') {
    setMode(m);
    if (m === 'collect') {
      setPickup((p) => (p && PICKUP_POINTS.some((x) => x.label === p.label) ? p : null));
      setOpen('pickup');
    } else {
      setPickup((p) => p ?? PLACES[0]);
      setOpen(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup || !drop) return;
    setBusy(true);
    setError(null);
    // Google sign-ups have no phone yet: save it so the rider can call.
    if (needsPhone) {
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
        recipient_name: collect ? null : recName.trim() || null,
        recipient_phone: collect ? null : recPhone.trim() || null,
        recipient_address: addr.directions.trim() || null,
        drop_building: addr.building.trim() || null,
        drop_floor: addr.floor.trim() || null,
        drop_unit: addr.unit.trim() || null,
        order_kind: mode,
        collection_details: collect ? [`Order no / code: ${colCode.trim()}`, colName.trim() && `Name on order: ${colName.trim()}`].filter(Boolean).join(' · ') : null,
        pickup_contact_phone: (collect ? pickPhone.trim() || profile!.phone || phone.trim() : pickPhone.trim()) || null,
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

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  const toggle = (s: Section) => setOpen(open === s ? null : s);
  const ItemIcon = ITEM_ICON[item];
  const types = Object.keys(ITEM_LABEL) as ItemType[];

  const placePanel = (t: Target, value: Place | null, set: (p: Place | null) => void) => (
    <div className="co-panel">
      <button type="button" className="co-locate" onClick={() => locateMe(t)} disabled={locating !== null}>
        <IconPin size={18} color="#c2410c" />
        {locating === t ? 'Finding you…' : 'Use my current location'}
      </button>
      <label htmlFor={`sel-${t}`}>Or pick a place</label>
      <select id={`sel-${t}`} value={value && ALL_PLACES.some((p) => p.label === value.label) ? value.label : ''} onChange={(e) => set(ALL_PLACES.find((p) => p.label === e.target.value) ?? null)}>
        <option value="">{value ? value.label : 'Choose a place'}</option>
        <optgroup label="Around Kitale">
          {PLACES.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
        </optgroup>
        <optgroup label="Parcel pickup points">
          {PICKUP_POINTS.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
        </optgroup>
      </select>
      <p className="co-hint">You can also tap the map above to drop a pin.</p>
      {locError && <p className="error" role="alert">{locError}</p>}
    </div>
  );

  return (
    <Shell profile={profile} bare notabs>
      <form className="co" onSubmit={submit}>
        <header className="co-bar">
          <Link href="/orders" className="co-back" aria-label="Back"><BackIcon /></Link>
          <h1>New delivery</h1>
        </header>

        <div className="rs-seg co-seg" role="tablist" aria-label="What do you need?">
          <button type="button" role="tab" aria-selected={!collect} className={!collect ? 'on' : ''} onClick={() => switchMode('send')}>Send parcel</button>
          <button type="button" role="tab" aria-selected={collect} className={collect ? 'on' : ''} onClick={() => switchMode('collect')}>Collect parcel</button>
        </div>

        <section className="co-sec">
          <h2>Your order</h2>
          <button type="button" className="co-row" onClick={() => toggle('order')} aria-expanded={open === 'order'}>
            <span className="co-ic"><ItemIcon size={24} color={ITEM_COLOR[item]} /></span>
            <span className="co-txt"><b>{ITEM_LABEL[item]}</b><small>{notes.trim() || collect ? 'What are we collecting for you?' : 'Add what you are sending'}</small></span>
            <Chevron open={open === 'order'} />
          </button>
          {open === 'order' && (
            <div className="co-panel">
              <div className="co-types" role="radiogroup" aria-label="Item type">
                {types.map((k) => {
                  const Icon = ITEM_ICON[k];
                  return (
                    <button key={k} type="button" role="radio" aria-checked={item === k} className={item === k ? 'co-type on' : 'co-type'} onClick={() => setItem(k)}>
                      <span className={`c-${k}`}><Icon size={24} color={ITEM_COLOR[k]} /></span>
                      {ITEM_LABEL[k]}
                    </button>
                  );
                })}
              </div>
              <label htmlFor="notes">Notes for the rider (optional)</label>
              <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What it is, gate colour, who to ask for" />
            </div>
          )}
        </section>

        <section className="co-sec">
          <h2>Delivery details</h2>
          <div className="co-map">
            <Map pins={pins} line={pickup && drop ? [[pickup.lat, pickup.lng], [drop.lat, drop.lng]] : undefined} onPick={pickFromMap} height={190} />
          </div>

          <button type="button" className="co-row" onClick={() => toggle('pickup')} aria-expanded={open === 'pickup'}>
            <span className="co-ic"><IconPin size={22} color="#0B1220" /></span>
            <span className="co-txt"><small className="lbl">{collect ? 'Collect from' : 'Where from?'}</small><b className={pickup ? '' : 'none'}>{pickup ? pickup.label : 'No address set'}</b></span>
            <Chevron open={open === 'pickup'} />
          </button>
          {open === 'pickup' && placePanel('pickup', pickup, setPickup)}

          <button type="button" className="co-row" onClick={() => toggle('drop')} aria-expanded={open === 'drop'}>
            <span className="co-ic"><IconPin size={22} color="#0B1220" /></span>
            <span className="co-txt"><small className="lbl">{collect ? 'Deliver to me at' : 'Where to?'}</small><b className={drop ? '' : 'none'}>{drop ? drop.label : 'No address set'}</b></span>
            <Chevron open={open === 'drop'} />
          </button>
          {open === 'drop' && placePanel('drop', drop, setDrop)}

          <button type="button" className="co-row" onClick={() => toggle('address')} aria-expanded={open === 'address'}>
            <span className="co-ic"><IconPin size={22} color="#0B1220" /></span>
            <span className="co-txt"><b>Address details</b><small>{addressSummary({ building: addr.building, floor: addr.floor, unit: addr.unit }) || 'Building, floor and door number'}</small></span>
            <Chevron open={open === 'address'} />
          </button>
          {open === 'address' && <AddressFields value={addr} onChange={setAddr} idPrefix="rq" />}

          {outside && <p className="error" role="alert">One of these places is more than {SERVICE_RADIUS_KM} km from Kitale town. MODO may not deliver there.</p>}

          {collect ? (
            <>
              <button type="button" className="co-row" onClick={() => toggle('collect')} aria-expanded={open === 'collect'}>
                <span className="co-ic"><GiftIcon /></span>
                <span className="co-txt"><b>Collection details</b><small>{colCode.trim() ? `Order no / code: ${colCode.trim()}` : 'Needed so the rider can collect it'}</small></span>
                <Chevron open={open === 'collect'} />
              </button>
              {open === 'collect' && (
                <div className="co-panel">
                  <label htmlFor="cc">Order number or collection code</label>
                  <input id="cc" value={colCode} onChange={(e) => setColCode(e.target.value)} maxLength={80} placeholder="e.g. the number in your Jumia SMS" autoComplete="off" required />
                  <label htmlFor="cn">Name on the order (optional)</label>
                  <input id="cn" value={colName} onChange={(e) => setColName(e.target.value)} maxLength={80} autoComplete="off" />
                  <label htmlFor="cp">Phone the shop can call (optional)</label>
                  <input id="cp" type="tel" value={pickPhone} onChange={(e) => setPickPhone(e.target.value)} maxLength={30} placeholder={profile.phone ?? '07XX XXX XXX'} autoComplete="off" />
                  <p className="co-hint">Some offices ask for your ID. Tell the rider in the notes if so.</p>
                </div>
              )}
            </>
          ) : (
            <>
              <label className="co-inl" htmlFor="pp">Phone at the pickup place (optional)</label>
              <input id="pp" className="co-inp" type="tel" value={pickPhone} onChange={(e) => setPickPhone(e.target.value)} maxLength={30} placeholder="07XX XXX XXX" autoComplete="off" />
            </>
          )}

          {!collect && (<>
          <button type="button" className="co-row" onClick={() => toggle('someone')} aria-expanded={open === 'someone'}>
            <span className="co-ic"><GiftIcon /></span>
            <span className="co-txt"><b>Sending to someone else?</b><small>{recName || recPhone ? `${recName} ${recPhone}`.trim() : 'Add their details to help the rider'}</small></span>
            <Chevron open={open === 'someone'} />
          </button>
          {open === 'someone' && (
            <div className="co-panel">
              <label htmlFor="rn">Receiver&apos;s name</label>
              <input id="rn" value={recName} onChange={(e) => setRecName(e.target.value)} autoComplete="off" />
              <label htmlFor="rp">Receiver&apos;s phone</label>
              <input id="rp" type="tel" value={recPhone} onChange={(e) => setRecPhone(e.target.value)} placeholder="07XX XXX XXX" autoComplete="off" />
              <p className="co-hint">Add their building, floor and door number under Address details above.</p>
            </div>
          )}
          </>)}
        </section>

        <section className="co-sec">
          <h2>Delivery option</h2>
          <div className="co-opt on">
            <b>Standard</b>
            <small>As soon as a rider is free</small>
          </div>
        </section>

        <section className="co-sec">
          <h2>Payment method</h2>
          <button type="button" className="co-row" onClick={() => toggle('pay')} aria-expanded={open === 'pay'}>
            <span className="co-ic"><WalletIcon /></span>
            <span className="co-txt"><b>{payment === 'mpesa' ? 'M-Pesa' : 'Cash'}</b><small>Pay the rider on arrival</small></span>
            <Chevron open={open === 'pay'} />
          </button>
          {open === 'pay' && (
            <div className="co-panel" role="radiogroup" aria-label="Payment method">
              <button type="button" role="radio" aria-checked={payment === 'mpesa'} className={payment === 'mpesa' ? 'co-choice on' : 'co-choice'} onClick={() => { setPayment('mpesa'); setOpen(null); }}>M-Pesa</button>
              <button type="button" role="radio" aria-checked={payment === 'cash'} className={payment === 'cash' ? 'co-choice on' : 'co-choice'} onClick={() => { setPayment('cash'); setOpen(null); }}>Cash</button>
            </div>
          )}
          {needsPhone && (
            <div className="co-panel" style={{ marginTop: 8 }}>
              <label htmlFor="phone">Your phone number</label>
              <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" placeholder="07XX XXX XXX" />
              <p className="co-hint">So the rider can call you.</p>
            </div>
          )}
        </section>

        <section className="co-sum">
          <h2>Summary</h2>
          <div className="co-line"><span>Distance</span><b>{km !== null ? `${km.toFixed(1)} km` : '-'}</b></div>
          <div className="co-line"><span>Delivery fee</span><b>{fee !== null ? `KES ${fee}` : '-'}</b></div>
          <div className="co-line total"><span>Total to pay</span><b>{fee !== null ? `KES ${fee}` : '-'}</b></div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="co-pay" type="submit" disabled={busy || !ready}>
            {busy ? 'Requesting…' : !pickup || !drop ? 'Set both places to continue' : 'Request delivery'}
          </button>
        </section>
      </form>
    </Shell>
  );
}
