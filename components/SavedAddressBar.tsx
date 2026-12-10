'use client';

import { useState } from 'react';
import type { Place } from '@/lib/places';
import type { AddressValue } from '@/components/AddressFields';
import { SavedAddress, toAddressValue, toPlace, useSavedAddresses } from '@/lib/savedAddresses';

const PRESETS = ['Home', 'Work', 'Other'];

export function LabelIcon({ label }: { label: string }) {
  const l = label.toLowerCase();
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {l === 'home' ? <path d="M4 11l8-6.5 8 6.5M6 10v9h12v-9M10 19v-5h4v5" />
        : l === 'work' ? <path d="M4 8h16v11H4zM9 8V6a1 1 0 011-1h4a1 1 0 011 1v2M4 13h16" />
        : <><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0113 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.3" /></>}
    </svg>
  );
}

// Saved addresses as one-tap chips, plus a small form to save the address currently filled in.
export default function SavedAddressBar({ userId, drop, addr, onUse }: {
  userId: string;
  drop: Place | null;
  addr: AddressValue;
  onUse: (place: Place, addr: AddressValue) => void;
}) {
  const { list, loading, save } = useSavedAddresses(userId);
  const [saving, setSaving] = useState(false);
  const [preset, setPreset] = useState('Home');
  const [custom, setCustom] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  if (loading) return null;

  const alreadySaved = !!drop && list.some((a) => a.lat === drop.lat && a.lng === drop.lng && (a.unit ?? '') === addr.unit.trim() && (a.building ?? '') === addr.building.trim());
  const canSave = !!drop && !alreadySaved && list.length < 10;
  const name = preset === 'Other' ? custom : preset;

  async function doSave() {
    if (!drop) return;
    setBusy(true);
    setErr(null);
    const e = await save(name, drop, addr);
    setBusy(false);
    if (e) { setErr(e); return; }
    setDone(name.trim());
    setSaving(false);
    setCustom('');
  }

  if (list.length === 0 && !canSave) return null;

  return (
    <div className="sa">
      {list.length > 0 && (
        <>
          <p className="sa-title">Saved addresses</p>
          <div className="sa-chips">
            {list.map((a: SavedAddress) => {
              const on = !!drop && drop.lat === a.lat && drop.lng === a.lng && addr.unit.trim() === (a.unit ?? '') && addr.building.trim() === (a.building ?? '');
              return (
                <button key={a.id} type="button" className={on ? 'sa-chip on' : 'sa-chip'} onClick={() => { onUse(toPlace(a), toAddressValue(a)); setDone(null); }}>
                  <LabelIcon label={a.label} />
                  <span><b>{a.label}</b><small>{a.place_label}</small></span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {done && <p className="sa-ok" role="status">Saved as {done}. Next time it is one tap.</p>}
      {canSave && !saving && (
        <button type="button" className="sa-save" onClick={() => { setSaving(true); setDone(null); }}>+ Save this address</button>
      )}
      {saving && (
        <div className="sa-form">
          <p className="sa-title">Save as</p>
          <div className="sa-presets">
            {PRESETS.map((p) => (
              <button key={p} type="button" className={preset === p ? 'on' : ''} onClick={() => setPreset(p)}>{p}</button>
            ))}
          </div>
          {preset === 'Other' && (
            <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={30} placeholder="e.g. Mum's place" aria-label="Address name" autoComplete="off" />
          )}
          {err && <p className="error" role="alert">{err}</p>}
          <div className="sa-actions">
            <button type="button" className="btn primary" onClick={doSave} disabled={busy || !name.trim()}>{busy ? 'Saving…' : 'Save address'}</button>
            <button type="button" className="btn" onClick={() => { setSaving(false); setErr(null); }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
