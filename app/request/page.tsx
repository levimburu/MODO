'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { PLACES, Place } from '@/lib/places';
import { distanceKm, estimateFee } from '@/lib/fee';
import { ITEM_LABEL, ItemType } from '@/lib/types';
import Shell from '@/components/Shell';
import Map from '@/components/Map';
import type { Pin } from '@/components/MapInner';

type Target = 'pickup' | 'drop';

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

  const pins = useMemo<Pin[]>(() => {
    const out: Pin[] = [];
    if (pickup) out.push({ id: 'p', lat: pickup.lat, lng: pickup.lng, label: `Pickup: ${pickup.label}`, kind: 'pickup' });
    if (drop) out.push({ id: 'd', lat: drop.lat, lng: drop.lng, label: `Drop-off: ${drop.label}`, kind: 'drop' });
    return out;
  }, [pickup, drop]);

  const km = pickup && drop ? distanceKm(pickup.lat, pickup.lng, drop.lat, drop.lng) : null;
  const fee = km !== null ? estimateFee(km) : null;

  function pickFromMap(lat: number, lng: number) {
    const place = { label: 'Pin on map', lat, lng };
    if (target === 'pickup') setPickup(place);
    else setDrop(place);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup || !drop) return;
    setBusy(true);
    setError(null);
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

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const placeSelect = (value: Place | null, set: (p: Place | null) => void, id: string) => (
    <select
      id={id}
      value={value && PLACES.some((p) => p.label === value.label) ? value.label : ''}
      onChange={(e) => set(PLACES.find((p) => p.label === e.target.value) ?? null)}
    >
      <option value="">{value ? value.label : 'Choose a place or tap the map'}</option>
      {PLACES.map((p) => (
        <option key={p.label} value={p.label}>{p.label}</option>
      ))}
    </select>
  );

  return (
    <Shell profile={profile}>
      <h1>Where should we deliver?</h1>
      <form onSubmit={submit}>
        <div className="card">
          <label htmlFor="pickup">Pickup</label>
          {placeSelect(pickup, setPickup, 'pickup')}
          <label htmlFor="drop">Drop-off</label>
          {placeSelect(drop, setDrop, 'drop')}
          <div className="row" style={{ margin: '14px 0 10px' }}>
            <span className="muted">Tap the map to set:</span>
            <button type="button" className={target === 'pickup' ? 'btn small dark' : 'btn small'} onClick={() => setTarget('pickup')}>Pickup</button>
            <button type="button" className={target === 'drop' ? 'btn small dark' : 'btn small'} onClick={() => setTarget('drop')}>Drop-off</button>
          </div>
          <Map pins={pins} line={pickup && drop ? [[pickup.lat, pickup.lng], [drop.lat, drop.lng]] : undefined} onPick={pickFromMap} height={300} />
        </div>

        <div className="card">
          <label htmlFor="item">What are we sending?</label>
          <select id="item" value={item} onChange={(e) => setItem(e.target.value as ItemType)}>
            {(Object.keys(ITEM_LABEL) as ItemType[]).map((k) => (
              <option key={k} value={k}>{ITEM_LABEL[k]}</option>
            ))}
          </select>
          <label htmlFor="notes">Notes for the rider (optional)</label>
          <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate colour, who to ask for, call on arrival" />
          <label htmlFor="pay">How will you pay?</label>
          <select id="pay" value={payment} onChange={(e) => setPayment(e.target.value as 'cash' | 'mpesa')}>
            <option value="mpesa">M-Pesa to the rider on delivery</option>
            <option value="cash">Cash on delivery</option>
          </select>
        </div>

        <div className="card dark">
          <div className="row between">
            <div>
              <div className="muted" style={{ color: '#94a3b8' }}>Estimated fee</div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: 'var(--orange)' }}>
                {fee !== null ? `KES ${fee}` : '—'}
              </div>
            </div>
            <div className="muted" style={{ color: '#94a3b8' }}>{km !== null ? `About ${km.toFixed(1)} km` : 'Pick both places'}</div>
          </div>
          {error && <p className="error" role="alert" style={{ color: '#fca5a5' }}>{error}</p>}
          <button className="btn primary" type="submit" disabled={busy || !pickup || !drop} style={{ width: '100%', marginTop: 16 }}>
            {busy ? 'Requesting…' : 'Request delivery'}
          </button>
        </div>
      </form>
    </Shell>
  );
}
