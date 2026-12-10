'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { tierFor, TIERS, type PointRow } from '@/lib/points';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';

export default function RewardsPage() {
  const { profile, error } = useProfile(['rider']);
  const [rows, setRows] = useState<PointRow[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    supabase().from('rider_points').select('*').eq('rider_id', profile.id).order('created_at', { ascending: false }).limit(100)
      .then(({ data, error: err }) => { if (err) setLoadErr(err.message); else setRows(data as PointRow[]); });
  }, [profile]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  const total = (rows ?? []).reduce((s, r) => s + r.points, 0);
  const t = tierFor(total);

  return (
    <Shell profile={profile} bare>
      <div className="rd">
        <section className="rd-top rw-top">
          <div className="rw-hero">
            <small>Your points</small>
            <b>{total.toLocaleString('en-KE')}</b>
            <span className="rw-tier" style={{ background: t.cur.bg, color: t.cur.color }}>{t.cur.name}</span>
          </div>
        </section>
        <section className="rd-sheet">
          <div className="rw-card">
            <div className="rw-bar"><i style={{ width: `${t.pct}%` }} /></div>
            <p>{t.next ? <><b>{t.toNext.toLocaleString('en-KE')} points</b> to reach {t.next.name}</> : <b>You are at the top level. Well done!</b>}</p>
            <div className="rw-tiers">
              {TIERS.map((x) => <span key={x.name} className={total >= x.min ? 'on' : ''}>{x.name}<small>{x.min.toLocaleString('en-KE')}+</small></span>)}
            </div>
          </div>

          <div className="rw-how">
            <b>How you earn</b>
            <p>10 points for every delivery, plus 2 points for each km. Dispatchers can also give bonus points.</p>
          </div>

          <h2 className="rw-h">History</h2>
          {loadErr && <p className="error">{loadErr}</p>}
          {rows && rows.length === 0 && <div className="rd-empty"><b>No points yet</b><span>Complete a delivery to earn your first points.</span></div>}
          {(rows ?? []).map((r) => (
            <div key={r.id} className="rw-row">
              <span className="rw-ic" aria-hidden="true">{r.reason === 'bonus' ? '★' : '✓'}</span>
              <span className="rw-tx">
                <b>{r.reason === 'bonus' ? 'Bonus points' : `Delivery${r.order_id ? ` #${r.order_id}` : ''}`}</b>
                <small>{r.note ? `${r.note} · ` : ''}{new Date(r.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</small>
              </span>
              <span className="rw-pt">{r.points > 0 ? '+' : ''}{r.points}</span>
            </div>
          ))}
        </section>
      </div>
    </Shell>
  );
}
