'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProfile } from '@/lib/useProfile';
import { PLACES, Place } from '@/lib/places';
import { SavedAddress, toAddressValue, toPlace, useSavedAddresses } from '@/lib/savedAddresses';
import AddressFields, { addressSummary, EMPTY_ADDRESS, AddressValue } from '@/components/AddressFields';
import PlacePicker from '@/components/PlacePicker';
import { LabelIcon } from '@/components/SavedAddressBar';
import { RIBack } from '@/components/RowIcons';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';

const PRESETS = ['Home', 'Work', 'Other'];

export default function AddressesPage() {
  const { profile, error: profileError } = useProfile(['customer']);
  const { list, loading, save, remove } = useSavedAddresses(profile?.id);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [preset, setPreset] = useState('Home');
  const [custom, setCustom] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const [addr, setAddr] = useState<AddressValue>(EMPTY_ADDRESS);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton />;

  function startNew() {
    setEditing('new'); setPreset(list.some((a) => a.label === 'Home') ? (list.some((a) => a.label === 'Work') ? 'Other' : 'Work') : 'Home');
    setCustom(''); setPlace(null); setAddr(EMPTY_ADDRESS); setErr(null);
  }
  function startEdit(a: SavedAddress) {
    setEditing(a.id);
    if (PRESETS.slice(0, 2).includes(a.label)) { setPreset(a.label); setCustom(''); } else { setPreset('Other'); setCustom(a.label); }
    setPlace(toPlace(a)); setAddr(toAddressValue(a)); setErr(null);
  }
  function locate() {
    setErr(null);
    if (!('geolocation' in navigator)) { setErr('This browser cannot share your location. Pick a place from the list.'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setLocating(false); setPlace({ label: 'My location', lat: p.coords.latitude, lng: p.coords.longitude }); },
      () => { setLocating(false); setErr('Could not get your location. Allow location access, or pick a place from the list.'); },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!place) { setErr('Choose the area first'); return; }
    setBusy(true); setErr(null);
    const name = preset === 'Other' ? custom : preset;
    const r = await save(name, place, addr, editing && editing !== 'new' ? editing : undefined);
    setBusy(false);
    if (r) { setErr(r); return; }
    setEditing(null);
  }

  return (
    <Shell profile={profile} bare notabs>
      <div className="pf-page">
        <header className="pf-bar">
          <Link href="/account" className="pf-back" aria-label="Back"><RIBack /></Link>
          <h1>Saved addresses</h1>
        </header>
        <div className="sa-wrap">
        <p className="muted">Save the places you deliver to often. Pick one when you order and skip typing the details again.</p>

        {loading ? <p className="muted">Loading…</p> : list.length === 0 && editing === null && (
          <div className="sa-empty"><p><b>No saved addresses yet</b></p><p className="muted">Add Home or Work to get started.</p></div>
        )}

        {editing === null && list.map((a) => (
          <div key={a.id} className="sa-card">
            <span className="sa-ico"><LabelIcon label={a.label} /></span>
            <div className="sa-body">
              <b>{a.label}</b>
              <span>{a.place_label}</span>
              {addressSummary(a) && <small>{addressSummary(a)}</small>}
              {a.directions && <small>{a.directions}</small>}
            </div>
            <div className="sa-btns">
              <button type="button" onClick={() => startEdit(a)}>Edit</button>
              <button type="button" className="del" onClick={() => { if (confirm(`Delete “${a.label}”?`)) remove(a.id); }}>Delete</button>
            </div>
          </div>
        ))}

        {editing === null && list.length < 10 && (
          <button type="button" className="btn primary block" onClick={startNew}>+ Add an address</button>
        )}

        {editing !== null && (
          <form className="sa-edit" onSubmit={submit}>
            <h2>{editing === 'new' ? 'New address' : 'Edit address'}</h2>
            <span className="pp-lbl" style={{ marginTop: 0 }}>Name</span>
            <div className="sa-presets">
              {PRESETS.map((p) => <button key={p} type="button" className={preset === p ? 'on' : ''} onClick={() => setPreset(p)}>{p}</button>)}
            </div>
            {preset === 'Other' && <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={30} placeholder="e.g. Mum's place" aria-label="Address name" autoComplete="off" required />}

            <div className="co-panel" style={{ marginTop: 12 }}>
              <p style={{ margin: '0 0 8px', fontWeight: 700 }}>{place ? place.label : <span style={{ color: '#a16207' }}>No area chosen</span>}</p>
              <button type="button" className="co-locate" onClick={locate} disabled={locating}>{locating ? 'Finding you…' : 'Use my current location'}</button>
              <PlacePicker groups={[{ title: 'Around Kitale', places: PLACES }]} value={place} onSelect={(p) => setPlace(p)} title="Choose the area" />
            </div>
            <AddressFields value={addr} onChange={setAddr} idPrefix="sv" hidePin />

            {err && <p className="error" role="alert">{err}</p>}
            <div className="sa-actions">
              <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
              <button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        )}
        </div>
      </div>
    </Shell>
  );
}
