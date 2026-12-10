'use client';

import Link from 'next/link';
import { useProfile } from '@/lib/useProfile';
import Shell from '@/components/Shell';
import { RIBack, RICard } from '@/components/RowIcons';
import PageSkeleton from '@/components/Skeleton';

export default function Payments() {
  const { profile, error } = useProfile();
  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;
  return (
    <Shell profile={profile} bare notabs>
      <div className="pf-page">
        <header className="pf-bar">
          <Link href="/account" className="pf-back" aria-label="Back"><RIBack /></Link>
          <h1>Payments</h1>
        </header>
        <p className="pf-sub">Ways to pay</p>
        <div className="pf-list">
          <div className="pf-row static"><span className="pf-ic"><RICard /></span><span className="pf-txt"><b>M-Pesa</b><small>Pick it at checkout for each order</small></span></div>
          <div className="pf-row static"><span className="pf-ic"><RICard /></span><span className="pf-txt"><b>Cash</b><small>Pick it at checkout for each order</small></span></div>
        </div>
        <p className="pf-note">Saved payment methods and card payments are not available yet.</p>
      </div>
    </Shell>
  );
}
