'use client';

import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import Shell from '@/components/Shell';

const ROLE_LABEL = { customer: 'Customer', rider: 'Rider', dispatcher: 'Dispatcher' } as const;

export default function AccountPage() {
  const router = useRouter();
  const { profile, error } = useProfile();

  async function signOut() {
    await supabase().auth.signOut();
    router.replace('/login');
  }

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const initial = (profile.full_name ?? 'M').trim().charAt(0).toUpperCase();

  return (
    <Shell profile={profile}>
      <h1>Account</h1>
      <div className="card">
        <div className="row">
          <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{initial}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 18 }}>{profile.full_name ?? 'MODO user'}</div>
            <div className="muted">{ROLE_LABEL[profile.role]}</div>
          </div>
        </div>
        {profile.phone && (
          <p className="muted" style={{ marginBottom: 0 }}>Phone: {profile.phone}</p>
        )}
      </div>
      <button type="button" className="btn block" onClick={signOut}>Sign out</button>
    </Shell>
  );
}
