'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import { IconBox, IconHome, IconOrders, IconSearch, IconUser } from '@/components/Icons';

const IconStar = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800L3.500 9.700l5.900-.9z" /></svg>
);

export function Logo({ ink }: { ink?: boolean }) {
  return (
    <Link href="/" className={ink ? 'logo ink' : 'logo'} aria-label="MODO home">
      MODO<span>.</span>
    </Link>
  );
}

interface ShellProps {
  profile: Profile;
  children: React.ReactNode;
  wide?: boolean;
  flush?: boolean;
  bare?: boolean; // the page draws its own header (customer home)
  notabs?: boolean; // hide the bottom tab bar (checkout flow)
}

export default function Shell({ profile, children, wide, flush, bare, notabs }: ShellProps) {
  const router = useRouter();
  const path = usePathname();
  const isDispatcher = profile.role === 'dispatcher';
  const initial = (profile.full_name ?? 'M').trim().charAt(0).toUpperCase();

  async function signOut() {
    await supabase().auth.signOut();
    router.replace('/login');
  }

  const tabs =
    notabs
      ? []
      : profile.role === 'customer'
      ? [
          { href: '/orders', label: 'Home', icon: <IconHome size={22} />, on: path === '/orders' || path.startsWith('/shopping') || path.startsWith('/food') },
          { href: '/discover', label: 'Discover', icon: <IconSearch size={22} />, on: path.startsWith('/discover') || path.startsWith('/restaurant') },
          { href: '/my-orders', label: 'Orders', icon: <IconOrders size={22} />, on: path.startsWith('/my-orders') || path.startsWith('/track') },
          { href: '/account', label: 'Profile', icon: <IconUser size={22} />, on: path.startsWith('/account') },
        ]
      : profile.role === 'rider'
      ? [
          { href: '/rider', label: 'Jobs', icon: <IconBox size={24} />, on: path === '/rider' },
          { href: '/rider/rewards', label: 'Rewards', icon: <IconStar />, on: path.startsWith('/rider/rewards') },
          { href: '/account', label: 'Profile', icon: <IconUser size={22} />, on: path.startsWith('/account') },
        ]
      : [];

  const dkLinks =
    profile.role === 'customer'
      ? [
          { href: '/orders', label: 'Home', on: path === '/orders' },
          { href: '/food', label: 'Food', on: path.startsWith('/food') },
          { href: '/shopping', label: 'Shopping', on: path.startsWith('/shopping') },
          { href: '/discover', label: 'Restaurants', on: path.startsWith('/discover') || path.startsWith('/restaurant') },
          { href: '/my-orders', label: 'Orders', on: path.startsWith('/my-orders') || path.startsWith('/track') },
          { href: '/account', label: 'Profile', on: path.startsWith('/account') },
        ]
      : profile.role === 'rider'
      ? [
          { href: '/rider', label: 'Jobs', on: path === '/rider' },
          { href: '/rider/rewards', label: 'Rewards', on: path.startsWith('/rider/rewards') },
          { href: '/account', label: 'Profile', on: path.startsWith('/account') },
        ]
      : [];

  return (
    <>
      {!isDispatcher && (
        <header className="dk-top">
          <Logo ink />
          <nav className="dk-nav" aria-label="Main">
            {dkLinks.map((l) => (
              <Link key={l.href} href={l.href} className={l.on ? 'on' : ''} aria-current={l.on ? 'page' : undefined}>{l.label}</Link>
            ))}
          </nav>
          <span className="dk-right">
            {profile.role === 'customer' && <Link href="/request?loc=pickup" className="dk-loc">Kitale, Kenya</Link>}
            <Link href="/account" className="avatar" aria-label="Account">{initial}</Link>
          </span>
        </header>
      )}
      {!bare && (
      <header className={isDispatcher ? 'topbar' : 'topbar dk-hide'}>
        <Logo />
        {isDispatcher ? (
          <nav className="topnav" aria-label="Main">
            <Link href="/dispatch" className={path.startsWith('/dispatch') ? 'on' : ''}>Dispatch</Link>
            <Link href="/account" className={path.startsWith('/account') ? 'on' : ''}>Account</Link>
            <button type="button" className="linkbtn" onClick={signOut}>Sign out</button>
          </nav>
        ) : (
          <Link href="/account" className="avatar" aria-label="Account">{initial}</Link>
        )}
      </header>
      )}
      {bare ? (
        <main className={tabs.length ? 'bare withtabs' : 'bare'}>{children}</main>
      ) : (
      <main className={['page', wide ? 'wide' : '', flush ? 'flush' : '', tabs.length ? 'withtabs' : ''].join(' ').trim()}>
        {!flush && !wide && (
          <>
            <div className="glow" aria-hidden="true" />
            <div className="glow two" aria-hidden="true" />
          </>
        )}
        {children}
      </main>
      )}
      {tabs.length > 0 && (
        <nav className="tabbar" aria-label="Main">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className={['tab', t.on ? 'on' : ''].join(' ').trim()} aria-current={t.on ? 'page' : undefined}>
              <span className="ic">{t.icon}</span>
              <span className="l">{t.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
