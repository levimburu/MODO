'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import RestAvatar, { colorFor } from '@/components/Avatar';
import FoodIcon, { type FoodIconKey } from '@/components/FoodIcons';
import { RIBack } from '@/components/RowIcons';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import type { MenuItem, Restaurant } from '@/lib/types';

type Kind = 'fast' | 'chicken' | 'fish' | 'pizza' | 'grill' | 'drinks';
const KIND_LABEL: Record<Kind, string> = { fast: 'Fast food', chicken: 'Chicken', fish: 'Fish', pizza: 'Pizza', grill: 'Grill', drinks: 'Drinks' };
const KIND_RE: Record<Kind, RegExp> = {
  fast: /burger|chips|sausage|wings|pizza|samosa|mayai/i,
  chicken: /chicken|wings/i,
  fish: /tilapia|fish|omena/i,
  pizza: /pizza/i,
  grill: /nyama|mutura|grilled/i,
  drinks: /soda|juice|tea/i,
};
const isKind = (name: string, k: Kind) => KIND_RE[k].test(name);
const ICONS: { key: string; label: string; kind: Kind | 'soon'; src?: string; icon?: FoodIconKey }[] = [
  { key: 'promotions', label: 'Promotions', kind: 'soon', src: '/icons/categories/promotions.png' },
  { key: 'fast', label: 'Fast food', kind: 'fast', icon: 'fast' },
  { key: 'chicken', label: 'Chicken', kind: 'chicken', icon: 'chicken' },
  { key: 'fish', label: 'Fish', kind: 'fish', icon: 'fish' },
];
type Sort = 'rec' | 'az' | 'low';
const SORT_LABEL: Record<Sort, string> = { rec: 'Recommended', az: 'Name A to Z', low: 'Lowest price' };
const FEE_FROM = 150;

const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);
const Walk = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="13" cy="4.500" r="1.800" /><path d="M9 21l2-6-2-3 2-5 3 3 3 1M11 12l-3 2M13 15l3 6" /></svg>
);
const Bike = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h4l3-6h3l2 6M13 11l-1-3H9" /></svg>
);
const Arrow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
);

export default function FoodPage() {
  const { profile, error } = useProfile(['customer']);
  const [rests, setRests] = useState<Restaurant[] | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [pickup, setPickup] = useState(false);
  const [sort, setSort] = useState<Sort>('rec');
  const [sheet, setSheet] = useState<null | 'type' | 'sort'>(null);
  const [notice, setNotice] = useState('');
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const r = await supabase().from('restaurants').select('*').eq('is_active', true).order('sort');
      if (r.error) { setLoadErr(r.error.message); return; }
      const list = r.data as Restaurant[];
      setRests(list);
      const m = await supabase().from('menu_items').select('*').eq('is_available', true).order('sort');
      if (m.error) { setLoadErr(m.error.message); return; }
      setItems((m.data as MenuItem[]).filter((x) => list.some((y) => y.id === x.restaurant_id)));
    })();
  }, [profile]);

  const byId = useMemo(() => new Map((rests ?? []).map((r) => [r.id, r])), [rests]);

  const dishes = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = items.filter((x) => x.image_url && x.category !== 'Drinks' && !isKind(x.name, 'drinks'));
    if (kind) list = items.filter((x) => x.image_url && isKind(x.name, kind));
    if (t) list = list.filter((x) => x.name.toLowerCase().includes(t) || (byId.get(x.restaurant_id)?.name ?? '').toLowerCase().includes(t));
    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'low') return [...list].sort((a, b) => a.price_kes - b.price_kes);
    // recommended: take dishes turn by turn from each restaurant so one menu does not fill the rail
    const groups = new Map<number, MenuItem[]>();
    list.forEach((x) => groups.set(x.restaurant_id, [...(groups.get(x.restaurant_id) ?? []), x]));
    const out: MenuItem[] = [];
    for (let i = 0; out.length < list.length; i++) {
      let any = false;
      groups.forEach((g) => { if (g[i]) { out.push(g[i]); any = true; } });
      if (!any) break;
    }
    return out;
  }, [items, kind, q, sort, byId]);

  const places = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = rests ?? [];
    if (kind) list = list.filter((r) => items.some((x) => x.restaurant_id === r.id && isKind(x.name, kind)));
    if (t) list = list.filter((r) => r.name.toLowerCase().includes(t) || items.some((x) => x.restaurant_id === r.id && x.name.toLowerCase().includes(t)));
    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [rests, items, kind, q, sort]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  const href = (slug: string) => `/restaurant/${slug}${pickup ? '?mode=pickup' : ''}`;

  return (
    <Shell profile={profile} bare>
      <div className="gs gp fd">
        <header className="gp-top">
          <Link href="/orders" className="gp-back" aria-label="Back"><RIBack /></Link>
          <span className="gp-loc">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h2M8 12h2M8 16h2" /></svg>
            Kitale
          </span>
        </header>

        <h1 className="gp-title">Food</h1>

        <label className="gs-search gs-search-big">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in Food" aria-label="Search food" />
        </label>

        <div className="gp-depts">
          {ICONS.map((d) => {
            const on = d.kind !== 'soon' && kind === d.kind;
            return (
              <button key={d.key} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => {
                if (d.kind === 'soon') { setNotice(`${d.label} is not available yet.`); return; }
                setNotice(''); setKind(on ? null : d.kind);
              }}>
                {d.src
                  ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={d.src} alt="" width={64} height={64} />
                  : <span className="fd-ic"><FoodIcon k={d.icon!} /></span>}
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>
        {notice && <p className="gp-notice" role="status">{notice}</p>}

        <div className="gp-chips">
          <button type="button" className={`gp-chip${kind ? ' on' : ''}`} onClick={() => setSheet('type')}>{kind ? KIND_LABEL[kind] : 'Food type'} <Chevron /></button>
          <button type="button" className={`gp-chip${pickup ? ' on' : ''}`} aria-pressed={pickup} onClick={() => setPickup((p) => !p)}><Walk /> Pickup</button>
          <button type="button" className={`gp-chip${sort !== 'rec' ? ' on' : ''}`} onClick={() => setSheet('sort')}>{sort === 'rec' ? 'Sort by' : SORT_LABEL[sort]} <Chevron /></button>
        </div>

        {(loadErr || rests === null) && <p className="gs-empty">{loadErr ?? 'Loading food…'}</p>}

        {dishes.length > 0 && (
          <section className="fd-sec">
            <div className="fd-head">
              <div>
                <h2>Popular dishes</h2>
                <p>Order now and a MODO rider brings it to you</p>
              </div>
              <button type="button" className="fd-next" aria-label="See more dishes" onClick={() => rail.current?.scrollBy({ left: 330, behavior: 'smooth' })}><Arrow /></button>
            </div>
            <div className="fd-rail" ref={rail}>
              {dishes.map((x) => {
                const r = byId.get(x.restaurant_id);
                if (!r) return null;
                return (
                  <Link key={x.id} href={href(r.slug)} className="fd-dish">
                    <span className="fd-ph">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={x.image_url!} alt={x.name} loading="lazy" />
                      <span className="fd-lg"><RestAvatar name={r.name} size={40} logoUrl={r.logo_url} /></span>
                    </span>
                    <small>{r.name}</small>
                    <b>{x.name}</b>
                    <span className="fd-pr">KSh {x.price_kes.toLocaleString('en-KE')}.00</span>
                    <span className="fd-tag"><Bike /> From KES {FEE_FROM}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {places.length > 0 && (
          <section className="fd-sec">
            <div className="fd-head">
              <div>
                <h2>Restaurants in Kitale</h2>
                <p>{pickup ? 'Collect your order at the restaurant' : 'Open for orders right now'}</p>
              </div>
            </div>
            <div className="fd-places">
              {places.map((r) => (
                <Link key={r.id} href={href(r.slug)} className="fd-place" aria-label={r.name}>
                  <span className="fd-pb" style={r.cover_url ? undefined : { background: `linear-gradient(135deg, ${colorFor(r.name)}, #0b1220)` }}>
                    {r.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.cover_url} alt="" loading="lazy" />}
                  </span>
                  <span className="gp-meta">
                    <span className="gp-logo"><RestAvatar name={r.name} size={44} logoUrl={r.logo_url} /></span>
                    <span className="gp-nm"><b>{r.name}</b><small>{pickup ? `${r.prep_min} min pickup` : `${r.prep_min}–${r.prep_min + 15} min · From KES ${FEE_FROM}`}</small></span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {rests && dishes.length === 0 && places.length === 0 && <p className="gs-empty">Nothing matches that search.</p>}

        {sheet && (
          <div className="pp-overlay" onClick={() => setSheet(null)}>
            <div className="pp-sheet" style={{ padding: '18px 16px 20px' }} role="dialog" aria-label={sheet === 'type' ? 'Food type' : 'Sort by'} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>{sheet === 'type' ? 'Food type' : 'Sort by'}</h3>
              {sheet === 'type' ? (
                <>
                  <button type="button" role="radio" aria-checked={!kind} className={!kind ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setKind(null); setSheet(null); }}>All</button>
                  {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setKind(k); setSheet(null); }}>{KIND_LABEL[k]}</button>
                  ))}
                </>
              ) : (
                (Object.keys(SORT_LABEL) as Sort[]).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={sort === k} className={sort === k ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setSort(k); setSheet(null); }}>{SORT_LABEL[k]}</button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
