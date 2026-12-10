'use client';

import { useEffect, useState } from 'react';

export type AddressKind = 'house' | 'apartment' | 'building' | 'pin';

export interface AddressValue {
  kind: AddressKind | null;
  building: string;
  floor: string;
  unit: string;
  directions: string;
}

export const EMPTY_ADDRESS: AddressValue = { kind: null, building: '', floor: '', unit: '', directions: '' };

const KINDS: { id: AddressKind; label: string; desc: string }[] = [
  { id: 'house', label: 'House', desc: 'A home in an estate or on a street' },
  { id: 'apartment', label: 'Apartment', desc: 'A flat in a residential building' },
  { id: 'building', label: 'Office or shop in a building', desc: 'In town, for example Yes Plaza' },
  { id: 'pin', label: 'Use my location', desc: 'The rider comes to the pin on the map' },
];

// One line such as "Yes Plaza · Floor 3 · Shop 12", shown to the rider, dispatcher and customer.
export function addressSummary(a: { kind?: string | null; building?: string | null; floor?: string | null; unit?: string | null }): string {
  const b = a.building?.trim();
  const f = a.floor?.trim();
  const u = a.unit?.trim();
  switch (a.kind) {
    case 'pin':
      return 'Deliver to the shared location pin';
    case 'house':
      return [u && `House ${u}`, b].filter(Boolean).join(' · ');
    case 'apartment':
      return [b, f && `Floor ${f}`, u && `Apt ${u}`].filter(Boolean).join(' · ');
    case 'building':
      return [b, f && `Floor ${f}`, u && `Shop/office ${u}`].filter(Boolean).join(' · ');
    default:
      return [b, f && `Floor ${f}`, u && `Door ${u}`].filter(Boolean).join(' · ');
  }
}

const KindIcon = ({ id }: { id: AddressKind }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {id === 'house' && <path d="M4 11l8-6.500 8 6.500M6 10v9h12v-9M10 19v-5h4v5" />}
    {id === 'apartment' && <path d="M6 20V5a1 1 0 011-1h10a1 1 0 011 1v15M3 20h18M10 8h1M13 8h1M10 12h1M13 12h1M10 16h4" />}
    {id === 'building' && <path d="M3 9l1.500-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6" />}
    {id === 'pin' && <><path d="M12 21s-6.500-5.600-6.500-10.500a6.500 6.500 0 0113 0C18.500 15.400 12 21 12 21z" /><circle cx="12" cy="10.500" r="2.300" /></>}
  </svg>
);

// Doorstep details: the person first says what kind of place it is, then only the fields that suit it.
export default function AddressFields({ value, onChange, idPrefix = 'ad', onUseLocation, hidePin = false }: {
  value: AddressValue;
  onChange: (v: AddressValue) => void;
  idPrefix?: string;
  onUseLocation?: () => void;
  hidePin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const set = (k: keyof AddressValue) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  const cur = KINDS.find((k) => k.id === value.kind);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function choose(id: AddressKind) {
    // Switching type clears fields that no longer apply.
    onChange({ ...value, kind: id, floor: id === 'apartment' || id === 'building' ? value.floor : '', building: id === 'pin' ? '' : value.building, unit: id === 'pin' ? '' : value.unit });
    setOpen(false);
    if (id === 'pin') onUseLocation?.();
  }

  const k = value.kind;
  return (
    <div className="co-panel">
      <span className="pp-lbl" style={{ marginTop: 0 }}>What kind of place is it?</span>
      <button type="button" className="pp-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {cur ? <KindIcon id={cur.id} /> : <KindIcon id="house" />}
        <span className={cur ? 'pp-val' : 'pp-val none'}>{cur ? cur.label : 'Choose a place type'}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>

      {k === 'pin' && <p className="co-hint">We&apos;ll use your current location as the drop-off. Check the pin on the map, and add directions below if it helps.</p>}

      {k === 'house' && (
        <>
          <label htmlFor={`${idPrefix}-u`}>House name or number</label>
          <input id={`${idPrefix}-u`} value={value.unit} onChange={set('unit')} maxLength={30} placeholder="e.g. 14 or Green Gate" autoComplete="off" />
          <label htmlFor={`${idPrefix}-b`}>Estate or street (optional)</label>
          <input id={`${idPrefix}-b`} value={value.building} onChange={set('building')} maxLength={100} placeholder="e.g. Milimani Estate" autoComplete="off" />
        </>
      )}
      {(k === 'apartment' || k === 'building') && (
        <>
          <label htmlFor={`${idPrefix}-b`}>{k === 'apartment' ? 'Apartment block name' : 'Building name'}</label>
          <input id={`${idPrefix}-b`} value={value.building} onChange={set('building')} maxLength={100} placeholder={k === 'apartment' ? 'e.g. Sunrise Apartments' : 'e.g. Yes Plaza'} autoComplete="off" />
          <div className="co-two">
            <div>
              <label htmlFor={`${idPrefix}-f`}>Floor</label>
              <input id={`${idPrefix}-f`} value={value.floor} onChange={set('floor')} maxLength={20} placeholder="e.g. 3" autoComplete="off" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-u`}>{k === 'apartment' ? 'Apartment no.' : 'Shop or office no.'}</label>
              <input id={`${idPrefix}-u`} value={value.unit} onChange={set('unit')} maxLength={30} placeholder={k === 'apartment' ? 'e.g. B12' : 'e.g. 25'} autoComplete="off" />
            </div>
          </div>
        </>
      )}
      {k && (
        <>
          <label htmlFor={`${idPrefix}-d`}>Landmark or directions (optional)</label>
          <input id={`${idPrefix}-d`} value={value.directions} onChange={set('directions')} maxLength={200} placeholder="e.g. Opposite the bank, blue gate" autoComplete="off" />
        </>
      )}

      {open && (
        <div className="pp-overlay" onClick={() => setOpen(false)}>
          <div className="pp-sheet" role="dialog" aria-modal="true" aria-label="Place type" onClick={(e) => e.stopPropagation()}>
            <div className="pp-grab" aria-hidden="true" />
            <div className="pp-head">
              <h3>What kind of place is it?</h3>
              <button type="button" className="pp-x" onClick={() => setOpen(false)} aria-label="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div className="pp-list" style={{ paddingTop: 6 }}>
              {KINDS.filter((o) => !(hidePin && o.id === 'pin')).map((o) => (
                <button key={o.id} type="button" className={value.kind === o.id ? 'pp-row on' : 'pp-row'} onClick={() => choose(o.id)}>
                  <span className="pp-pin"><KindIcon id={o.id} /></span>
                  <span className="pp-name">{o.label}<small className="pp-sub">{o.desc}</small></span>
                  {value.kind === o.id && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
