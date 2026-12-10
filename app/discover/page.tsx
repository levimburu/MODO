'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import type { Restaurant } from '@/lib/types';
import Shell from '@/components/Shell';
import RestAvatar from '@/components/Avatar';
import { IconSearch } from '@/components/Icons';
import PageSkeleton, { ListSkeleton } from '@/components/Skeleton';

const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);
const PinB = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.200-7-11.500A7 7 0 0 1 19 9.500C19 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
);
const Clock = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="13" r="7.500" /><path d="M12 9v4l2.500 1.500" /></svg>
);
const Moto = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h4l3-6h3l2 6M13 11l-1-3H9" /></svg>
);

// Original magnifier illustration for the header.
const Magnifier = () => (
  <svg className="dc-mag" viewBox="0 0 200 220" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    <path d="M118 128 l46 62 c5 7 15 8 21 3 s7 -14 2 -21 l-44 -62 z" fill="#FFEDD5" stroke="#0B1220" strokeWidth="6" />
    <circle cx="84" cy="82" r="64" fill="#E2E8F0" stroke="#0B1220" strokeWidth="7" />
    <circle cx="84" cy="82" r="50" fill="#93C5FD" stroke="#0B1220" strokeWidth="5" />
    <path d="M52 72 a36 36 0 0 1 28 -26" fill="none" stroke="#fff" strokeWidth="8" opacity=".85" />
    <circle cx="66" cy="96" r="4" fill="#fff" opacity=".8" />
  </svg>
);

function Card({ r }: { r: Restaurant }) {
  const body = (
    <>
      <RestAvatar name={r.name} size={62} logoUrl={r.logo_url} />
      <span className="dc-txt">
        <b>{r.name}</b>
        {r.is_active ? (
          <span className="dc-facts"><span><Clock /> {r.prep_min} min</span><span><Moto /> From KES 150</span></span>
        ) : (
          <small>Joining MODO soon</small>
        )}
        {r.is_active && r.is_demo && <span className="dc-promo">Sample menu</span>}
        {!r.is_active && <span className="dc-tag">Coming soon</span>}
      </span>
    </>
  );
  return r.is_active ? (
    <Link href={`/restaurant/${r.slug}`} className="dc-card">{body}</Link>
  ) : (
    <div className="dc-card soon" aria-disabled="true">{body}</div>
  );
}

function Rail({ title, sub, list }: { title: string; sub: string; list: Restaurant[] }) {
  if (!list.length) return null;
  return (
    <section className="dc-sec">
      <h2>{title}</h2>
      <p>{sub}</p>
      <div className={list.length > 3 ? 'dc-rail wide' : 'dc-rail'}>
        {list.map((r) => <Card key={r.id} r={r} />)}
      </div>
    </section>
  );
}

export default function DiscoverPage() {
  const { profile, error: profileError } = useProfile(['customer']);
  const [rests, setRests] = useState<Restaurant[] | null>(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    supabase()
      .from('restaurants')
      .select('*')
      .order('sort')
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setRests(data as Restaurant[]);
      });
  }, [profile]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rests ?? []).filter((r) => !t || r.name.toLowerCase().includes(t) || (r.cuisine ?? '').toLowerCase().includes(t));
  }, [rests, q]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <PageSkeleton variant="discover" />;

  return (
    <Shell profile={profile} bare>
      <div className="gv">
        <section className="dc-top">
          <span className="dc-loc"><PinB /> Kitale, Kenya <Chevron /></span>
          <span className="dc-blob" aria-hidden="true" />
          <Magnifier />
          <h1>Discover</h1>
        </section>
        <svg className="dc-wave" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C90 0 170 2 250 14 C320 24 370 20 400 10 V30 H0 Z" fill="#fff" /></svg>

        <section className="gv-body" style={{ paddingTop: 0 }}>
          <label className="dc-search">
            <IconSearch size={22} color="#64748b" />
            <input type="search" placeholder="Search MODO" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search restaurants" />
          </label>

          {error && <p className="error" role="alert">{error}</p>}
          {rests === null && !error && <ListSkeleton />}

          <Rail title="Open for orders" sub="Order now and a MODO rider brings it to you" list={shown.filter((r) => r.is_active)} />
          <Rail title="Coming to MODO" sub="Big Kitale favourites joining soon" list={shown.filter((r) => !r.is_active)} />

          {rests && shown.length === 0 && <div className="hm-empty">No restaurants match that search.</div>}
        </section>
      </div>
    </Shell>
  );
}
