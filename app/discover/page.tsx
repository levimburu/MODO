'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import type { Restaurant } from '@/lib/types';
import Shell from '@/components/Shell';
import RestAvatar from '@/components/Avatar';
import { IconArrow, IconSearch } from '@/components/Icons';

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
  const open = shown.filter((r) => r.is_active);
  const soon = shown.filter((r) => !r.is_active);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <Shell profile={profile} bare>
      <div className="gv">
        <section className="dc-top">
          <h1>Discover</h1>
          <p>Order from restaurants and have it delivered.</p>
        </section>
        <svg className="dc-wave" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C90 0 170 2 250 14 C320 24 370 20 400 10 V30 H0 Z" fill="#fff" /></svg>

        <section className="gv-body" style={{ paddingTop: 0 }}>
          <label className="dc-search">
            <IconSearch size={20} color="#64748b" />
            <input type="search" placeholder="Search restaurants" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search restaurants" />
          </label>

          {error && <p className="error" role="alert">{error}</p>}
          {rests === null && !error && <p className="muted">Loading…</p>}

          {open.length > 0 && <h2 className="gv-h">Open for orders</h2>}
          {open.map((r) => (
            <Link key={r.id} href={`/restaurant/${r.slug}`} className="dc-card">
              <RestAvatar name={r.name} size={72} logoUrl={r.logo_url} />
              <span className="dc-txt">
                <b>{r.name}</b>
                <small>{r.tagline ?? r.cuisine ?? 'Restaurant'}</small>
                <span className="dc-meta">
                  <span>About {r.prep_min} min to prepare</span>
                  {r.is_demo && <span className="dc-tag demo">Sample menu</span>}
                </span>
              </span>
              <IconArrow size={20} color="#c2410c" />
            </Link>
          ))}

          {soon.length > 0 && <h2 className="gv-h">Coming soon</h2>}
          {soon.map((r) => (
            <div key={r.id} className="dc-card soon" aria-disabled="true">
              <RestAvatar name={r.name} size={72} logoUrl={r.logo_url} />
              <span className="dc-txt">
                <b>{r.name}</b>
                <small>Joining MODO soon</small>
              </span>
              <span className="dc-tag">Coming soon</span>
            </div>
          ))}

          {rests && shown.length === 0 && <div className="hm-empty">No restaurants match that search.</div>}
        </section>
      </div>
    </Shell>
  );
}
