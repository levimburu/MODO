'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Scooter from '@/components/Scooter';

// Opened from the "reset your password" email link.
export default function ResetPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase().auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true);
    });
    supabase().auth.getSession().then(({ data }) => data.session && setReady(true));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase().auth.updateUser({ password });
    setBusy(false);
    if (err) setError(err.message);
    else router.replace('/login');
  }

  return (
    <div className="lg">
      <div className="lg-hero">
        <div className="lg-logo">MODO<span>.</span></div>
        <div className="lg-glow" />
        <div className="lg-art"><Scooter width={230} /></div>
      </div>
      <main className="lg-sheet">
        <h1>New password</h1>
        {!ready ? (
          <p className="lg-switch" style={{ textAlign: 'left' }}>Open this page from the link in your reset email.</p>
        ) : (
          <form onSubmit={save}>
            <div className="lg-field">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              <input aria-label="New password" type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="lg-main" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save Password'}</button>
          </form>
        )}
      </main>
    </div>
  );
}
