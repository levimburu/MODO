'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Place } from '@/lib/places';

export interface PlaceGroup {
  title: string;
  places: Place[];
}

const Pin = ({ color = '#0B1220' }: { color?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0113 0C18.5 15.400 12 21 12 21z" />
    <circle cx="12" cy="10.500" r="2.300" />
  </svg>
);
const Check = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>
);

// A MODO-styled replacement for the phone's plain dropdown: search plus grouped places in a bottom sheet.
export default function PlacePicker({ groups, value, onSelect, title = 'Choose a place', label = 'Or pick a place' }: {
  groups: PlaceGroup[];
  value: Place | null;
  onSelect: (p: Place) => void;
  title?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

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

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return groups.map((g) => ({ ...g, places: g.places.filter((p) => !t || p.label.toLowerCase().includes(t)) })).filter((g) => g.places.length);
  }, [groups, q]);

  const close = () => { setOpen(false); setQ(''); };
  const known = !!value && groups.some((g) => g.places.some((p) => p.label === value.label));

  return (
    <>
      <span className="pp-lbl">{label}</span>
      <button type="button" className="pp-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Pin color="#c2410c" />
        <span className={known ? 'pp-val' : 'pp-val none'}>{known ? value!.label : 'Choose a place'}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>

      {open && (
        <div className="pp-overlay" onClick={close}>
          <div className="pp-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
            <div className="pp-grab" aria-hidden="true" />
            <div className="pp-head">
              <h3>{title}</h3>
              <button type="button" className="pp-x" onClick={close} aria-label="Close">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div className="pp-search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4 4" /></svg>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places" autoComplete="off" />
            </div>
            <div className="pp-list">
              {shown.length === 0 && <p className="pp-empty">No place matches &ldquo;{q}&rdquo;. Close this and tap the map to drop a pin instead.</p>}
              {shown.map((g) => (
                <div key={g.title}>
                  <p className="pp-group">{g.title}</p>
                  {g.places.map((p) => {
                    const on = value?.label === p.label;
                    return (
                      <button key={p.label} type="button" className={on ? 'pp-row on' : 'pp-row'} onClick={() => { onSelect(p); close(); }}>
                        <span className="pp-pin"><Pin color={on ? '#c2410c' : '#475569'} /></span>
                        <span className="pp-name">{p.label}</span>
                        {on && <Check />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
