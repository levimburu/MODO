'use client';

import Link from 'next/link';
import Shell from '@/components/Shell';
import PageSkeleton from '@/components/Skeleton';
import RestAvatar from '@/components/Avatar';
import { RIBack, RIChevron } from '@/components/RowIcons';
import { STORES } from '@/lib/stores';
import { SHOP_MAX } from '@/lib/fee';
import { useProfile } from '@/lib/useProfile';

export default function ShoppingPage() {
  const { profile, error } = useProfile(['customer']);
  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  return (
    <Shell profile={profile} bare>
      <div className="sh">
        <header className="sh-bar">
          <Link href="/orders" className="co-back" aria-label="Back"><RIBack /></Link>
          <h1>Shopping</h1>
        </header>

        <p className="sh-lead">Pick a supermarket. A MODO rider buys what is on your list and brings it to your door.</p>

        <h2 className="sh-h">Supermarkets in Kitale</h2>
        <div className="sh-list">
          {STORES.map((s) => (
            <Link key={s.slug} href={`/request?mode=shop&store=${s.slug}`} className="sh-card">
              <RestAvatar name={s.name} size={56} />
              <span className="sh-txt">
                <b>{s.name}</b>
                <small>A rider shops for you</small>
              </span>
              <RIChevron />
            </Link>
          ))}
        </div>

        <h2 className="sh-h">How it works</h2>
        <ol className="sh-steps">
          <li><b>1</b><span>Write your list and set a budget of up to KES {SHOP_MAX.toLocaleString()}.</span></li>
          <li><b>2</b><span>A rider buys the items at the store and calls you if something is missing.</span></li>
          <li><b>3</b><span>You pay on delivery: the receipt total plus the delivery and shopping fee.</span></li>
        </ol>
      </div>
    </Shell>
  );
}
