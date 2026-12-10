'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import { IconBox, IconHome, IconPlus, IconSearch, IconUser } from '@/components/Icons';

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
          { href: '/orders', label: 'Home', icon: <IconHome size={24} />, on: path === '/orders' || path.startsWith('/track') },
          { href: '/discover', label: 'Discover', icon: <IconSearch size={24} />, on: path.startsWith('/discover') || path.startsWith('/restaurant') },
          { href: '/request', label: 'Request', icon: <IconPlus size={24} color="#0B1220" />, on: path === '/request', fab: true },
          { href: '/account', label: 'Account', icon: <IconUser size={24} />, on: path === '/account' },
        ]
      : profile.role === 'rider'
      ? [
          { href: '/rider', label: 'Jobs', icon: <IconBox size={24} />, on: path === '/rider' },
          { href: '/account', label: 'Account', icon: <IconUser size={24} />, on: path === '/account' },
        ]
      : [];

  return (
    <>
      {!bare && (
      <header className="topbar">
        <Logo />
        {isDispatcher ? (
          <nav className="topnav" aria-label="Main">
            <Link href="/dispatch">Dispatch</Link>
            <Link href="/account">Account</Link>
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
            <Link key={t.href} href={t.href} className={['tab', t.on ? 'on' : '', t.fab ? 'fab' : ''].join(' ').trim()} aria-current={t.on ? 'page' : undefined}>
              {t.fab ? <span className="fabdot">{t.icon}</span> : t.icon}
              <span className="l">{t.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
