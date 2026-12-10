'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import RestAvatar from '@/components/Avatar';
import GroceryArt from '@/components/GroceryArt';
import { RIBack } from '@/components/RowIcons';
import { STORES, STORE_TIME, STORE_FEE_FROM, brandStyle } from '@/lib/stores';
import { useProfile } from '@/lib/useProfile';

const DEPTS = [
  { id: 'pantry', label: 'Supermarket' },
  { id: 'produce', label: 'Fresh produce' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'home', label: 'Household' },
];
// The four category icons on the Shopping page. `dept` is what tapping one does:
// null shows all supermarkets, a department id jumps to that shelf, 'soon' is not available yet.
const ICONS: { key: string; label: string; src: string; dept: string | null | 'soon' }[] = [
  { key: 'promotions', label: 'Promotions', src: '/icons/categories/promotions.png', dept: 'soon' },
  { key: 'supermarket', label: 'Supermarket', src: '/icons/categories/supermarket.png', dept: null },
  { key: 'alcohol', label: 'Drinks', src: '/icons/categories/alcohol.png', dept: 'drinks' },
  { key: 'local-market', label: 'Local Market', src: '/icons/categories/local-market.png', dept: 'produce' },
];
type Sort = 'rec' | 'az' | 'za';
const SORT_LABEL: Record<Sort, string> = { rec: 'Recommended', az: 'Name A to Z', za: 'Name Z to A' };

const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);

export default function ShoppingPage() {
  const { profile, error } = useProfile(['customer']);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('rec');
  const [sheet, setSheet] = useState<null | 'cat' | 'sort'>(null);
  const [notice, setNotice] = useState('');
  const [favs, setFavs] = useState<string[]>([]);

  useEffect(() => {
    try { setFavs(JSON.parse(localStorage.getItem('modo-fav-stores') || '[]')); } catch { /* ignore */ }
  }, []);
  function toggleFav(slug: string) {
    const next = favs.includes(slug) ? favs.filter((x) => x !== slug) : [...favs, slug];
    setFavs(next);
    try { localStorage.setItem('modo-fav-stores', JSON.stringify(next)); } catch { /* ignore */ }
  }

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  let shown = STORES.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()));
  if (sort === 'az') shown = [...shown].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'za') shown = [...shown].sort((a, b) => b.name.localeCompare(a.name));
  const deptName = dept ? DEPTS.find((d) => d.id === dept)?.label : null;

  return (
    <Shell profile={profile} bare>
      <div className="gs gp">
        <header className="gp-top">
          <Link href="/orders" className="gp-back" aria-label="Back"><RIBack /></Link>
          <span className="gp-loc">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h2M8 12h2M8 16h2" /></svg>
            Kitale
          </span>
        </header>

        <h1 className="gp-title">Shopping</h1>

        <label className="gs-search gs-search-big">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.500-3.500" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in Shopping" aria-label="Search stores" />
        </label>

        <div className="gp-depts">
          {ICONS.map((d) => {
            const on = d.dept !== 'soon' && dept === d.dept;
            return (
              <button key={d.key} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => { if (d.dept === 'soon') setNotice(`${d.label} is not available yet.`); else { setNotice(''); setDept(d.dept); } }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.src} alt="" width={64} height={64} />
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>
        {notice && <p className="gp-notice" role="status">{notice}</p>}

        <div className="gp-chips">
          <button type="button" className={`gp-chip${dept ? ' on' : ''}`} onClick={() => setSheet('cat')}>{deptName ?? 'Category'} <Chevron /></button>
          <button type="button" className={`gp-chip${sort !== 'rec' ? ' on' : ''}`} onClick={() => setSheet('sort')}>{sort === 'rec' ? 'Sort by' : SORT_LABEL[sort]} <Chevron /></button>
        </div>

        <div className="gp-info">
          <span>
            <b>NEED SOMETHING FROM THE SHOP?</b>
            <em>Pick a supermarket and add what you need. A rider buys it and brings it to your door.</em>
          </span>
          <span className="gp-info-art" aria-hidden="true"><GroceryArt k="produce" /></span>
        </div>

        <div className="gp-sec">
          <i className="gp-blob"><GroceryArt k="pantry" /></i>
          <h2>Supermarkets in Kitale</h2>
        </div>

        <div className="gp-cards">
          {shown.map((s) => (
            <div key={s.slug} className="gp-card" style={brandStyle(s.color)}>
              <Link href={`/shopping/${s.slug}${dept ? `?cat=${dept === 'pantry' ? 'pantry' : dept}` : ''}`} className="gp-link" aria-label={s.name}>
                <span className="gp-banner">
                  {s.banner
                    ? /* eslint-disable-next-line @next/next/no-img-element */ <img className={s.bannerFit === 'contain' ? 'contain' : ''} src={s.banner} alt="" />
                    : <span className="gp-banner-art"><GroceryArt k="produce" /><GroceryArt k="bakery" /><GroceryArt k="dairy" /></span>}
                </span>
                <span className="gp-meta">
                  <span className="gp-logo"><RestAvatar name={s.name} size={44} logoUrl={s.logo} /></span>
                  <span className="gp-nm"><b>{s.name}</b><small>{STORE_TIME} · From KES {STORE_FEE_FROM}</small></span>
                </span>
              </Link>
              <button type="button" className="gp-heart" aria-label={favs.includes(s.slug) ? `Remove ${s.name} from favourites` : `Add ${s.name} to favourites`} aria-pressed={favs.includes(s.slug)} onClick={() => toggleFav(s.slug)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill={favs.includes(s.slug) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z" /></svg>
              </button>
            </div>
          ))}
          {shown.length === 0 && <p className="gs-empty">No store matches that search.</p>}
        </div>

        {sheet && (
          <div className="pp-overlay" onClick={() => setSheet(null)}>
            <div className="pp-sheet" style={{ padding: '18px 16px 20px' }} role="dialog" aria-label={sheet === 'cat' ? 'Category' : 'Sort by'} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>{sheet === 'cat' ? 'Category' : 'Sort by'}</h3>
              {sheet === 'cat' ? (
                <>
                  <button type="button" role="radio" aria-checked={!dept} className={!dept ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setDept(null); setSheet(null); }}>All</button>
                  {DEPTS.map((d) => (
                    <button key={d.id} type="button" role="radio" aria-checked={dept === d.id} className={dept === d.id ? 'co-choice on' : 'co-choice'} style={{ marginBottom: 8 }} onClick={() => { setDept(d.id); setSheet(null); }}>{d.label}</button>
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
