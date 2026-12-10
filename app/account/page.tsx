'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import Shell from '@/components/Shell';
import InstallApp from '@/components/InstallApp';
import NotifyToggle from '@/components/NotifyToggle';
import { RICard, RIChevron, RIHelp, RILogout, RIOrders, RIPin, RIUser } from '@/components/RowIcons';
import PageSkeleton from '@/components/Skeleton';

const ROLE_LABEL = { customer: 'Customer', rider: 'Rider', dispatcher: 'Dispatcher' } as const;

export default function AccountPage() {
  const router = useRouter();
  const { profile, error } = useProfile();

  async function signOut() {
    await supabase().auth.signOut();
    router.replace('/login');
  }

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton variant="account" />;

  const initial = (profile.full_name ?? 'M').trim().charAt(0).toUpperCase();
  const name = profile.full_name ?? 'MODO user';

  if (profile.role === 'rider') {
    return (
      <Shell profile={profile} bare>
        <div className="pf">
          <section className="pf-top">
            <div className="pf-me">
              <span className="pf-av" aria-hidden="true">{initial}</span>
              <span className="pf-who">
                <b>{name}</b>
                <small>Rider · {profile.phone ?? 'No phone number yet'}</small>
              </span>
            </div>
          </section>
          <section className="pf-sheet">
            <h1>Profile</h1>
            <Link href="/rider" className="pf-row"><span className="pf-ic"><RIOrders /></span><b>My deliveries</b><RIChevron /></Link>
            <div className="pf-row static"><span className="pf-ic"><RIUser /></span><b>Status</b><span className="pf-val">{profile.is_online ? 'Online' : 'Offline'}</span></div>
            <NotifyToggle userId={profile.id} />
            <InstallApp />
            <button type="button" className="pf-row" onClick={signOut}><span className="pf-ic"><RILogout /></span><b>Sign out</b></button>
            <p className="pf-ver">MODO Deliveries · Kitale</p>
          </section>
        </div>
      </Shell>
    );
  }

  if (profile.role !== 'customer') {
    return (
      <Shell profile={profile} wide>
        <div className="dp-acct">
          <h1>Account</h1>
          <div className="dp-card">
            <div className="row">
              <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{initial}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{name}</div>
                <div className="muted">{ROLE_LABEL[profile.role]}{profile.phone ? ` · ${profile.phone}` : ''}</div>
              </div>
            </div>
          </div>
          <button type="button" className="btn block" onClick={signOut}>Sign out</button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell profile={profile} bare>
      <div className="pf">
        <section className="pf-top">
          <Link href="/account/faq" className="pf-help">Help</Link>
          <Link href="/account/details" className="pf-me">
            <span className="pf-av" aria-hidden="true">{initial}</span>
            <span className="pf-who">
              <b>{name}</b>
              <small>{profile.phone ?? 'Add your phone number'}</small>
            </span>
            <RIChevron />
          </Link>
        </section>
        <section className="pf-sheet">
          <h1>Profile</h1>
          <div className="pf-row">
            <span className="pf-ic"><RIOrders /></span>
            <b>Order history</b>
            <Link href="/my-orders" className="pf-pill">View in Orders</Link>
          </div>
          <Link href="/account/details" className="pf-row"><span className="pf-ic"><RIUser /></span><b>Account</b><RIChevron /></Link>
          <Link href="/account/addresses" className="pf-row"><span className="pf-ic"><RIPin /></span><b>Saved addresses</b><RIChevron /></Link>
          <Link href="/account/payments" className="pf-row"><span className="pf-ic"><RICard /></span><b>Payments</b><RIChevron /></Link>
          <Link href="/account/faq" className="pf-row"><span className="pf-ic"><RIHelp /></span><b>FAQ</b><RIChevron /></Link>
          <NotifyToggle userId={profile.id} />
          <InstallApp />
          <p className="pf-ver">MODO Deliveries · Kitale</p>
        </section>
      </div>
    </Shell>
  );
}
