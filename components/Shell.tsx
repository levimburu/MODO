'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="MODO home">
      MODO<span>.</span>
    </Link>
  );
}

export default function Shell({ profile, children, wide }: { profile: Profile; children: React.ReactNode; wide?: boolean }) {
  const router = useRouter();
  const links =
    profile.role === 'customer'
      ? [
          { href: '/request', label: 'New delivery' },
          { href: '/orders', label: 'My orders' },
        ]
      : profile.role === 'rider'
      ? [{ href: '/rider', label: 'Jobs' }]
      : [{ href: '/dispatch', label: 'Dispatch' }];

  async function signOut() {
    await supabase().auth.signOut();
    router.replace('/login');
  }

  return (
    <>
      <header className="topbar">
        <Logo />
        <nav className="topnav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          <button type="button" className="linkbtn" onClick={signOut}>
            Sign out
          </button>
        </nav>
      </header>
      <main className={wide ? 'page wide' : 'page'}>{children}</main>
    </>
  );
}
