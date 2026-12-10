'use client';

import Link from 'next/link';
import { useState } from 'react';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import RestAvatar from '@/components/Avatar';
import GroceryArt from '@/components/GroceryArt';
import { RIBack } from '@/components/RowIcons';
import { STORES } from '@/lib/stores';
import { GROCERY_CATEGORIES } from '@/lib/groceryCatalog';
import { STORE_TIME, STORE_FEE_FROM } from '@/lib/stores';
import { brandStyle } from '@/lib/stores';
import { useProfile } from '@/lib/useProfile';

const CHIPS: { key: string; label: string }[] = [
  { key: 'supermarket', label: 'Supermarket' },
  { key: 'pickup', label: 'Pickup' },
];

export default function ShoppingPage() {
  const { profile, error } = useProfile(['customer']);
  const [q, setQ] = useState('');
  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  const shown = STORES.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Shell profile={profile} bare notabs>
      <div className="gs">
        <header className="gs-top">
          <Link href="/orders" className="gs-circle" aria-label="Back"><RIBack /></Link>
          <label className="gs-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in Groceries" aria-label="Search stores" />
          </label>
        </header>

        <div className="gs-cats" aria-hidden="true">
          {GROCERY_CATEGORIES.filter((c) => ['pantry', 'produce', 'drinks', 'home'].includes(c.id)).map((c) => (
            <span key={c.id}><i><GroceryArt k={c.art} /></i>{c.name.split(',')[0].split(' &')[0]}</span>
          ))}
        </div>

        <div className="gs-chips">
          <span className="gs-chip on">{CHIPS[0].label}</span>
          <span className="gs-chip">{CHIPS[1].label}</span>
        </div>

        <p className="gs-count">{shown.length} {shown.length === 1 ? 'result' : 'results'}</p>

        <div className="gs-stores">
          {shown.map((s) => (
            <Link key={s.slug} href={`/shopping/${s.slug}`} className="gs-store" style={brandStyle(s.color)}>
              <span className="gs-banner" aria-hidden="true">
                {s.banner
                  ? /* eslint-disable-next-line @next/next/no-img-element */ <img className={`gs-banner-img${s.bannerFit === 'contain' ? ' contain' : ''}`} src={s.banner} alt="" />
                  : (
                    <>
                      <span className="gs-banner-art"><GroceryArt k="produce" /></span>
                      <span className="gs-banner-art"><GroceryArt k="bakery" /></span>
                      <span className="gs-banner-art"><GroceryArt k="dairy" /></span>
                    </>
                  )}
                <span className="gs-sample">Sample range</span>
              </span>
              <span className="gs-logo"><RestAvatar name={s.name} size={46} logoUrl={s.logo} /></span>
              <span className="gs-info">
                <b>{s.name}</b>
                <small>{STORE_TIME} · From KES {STORE_FEE_FROM} · A rider shops for you</small>
              </span>
            </Link>
          ))}
          {shown.length === 0 && <p className="gs-empty">No store matches that search.</p>}
        </div>
      </div>
    </Shell>
  );
}
