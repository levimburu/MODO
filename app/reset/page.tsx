'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/Shell';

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
    <>
      <header className="topbar"><Logo /></header>
      <main className="page" style={{ maxWidth: 440 }}>
        <div className="card">
          <h1>Set a new password</h1>
          {!ready ? (
            <p className="muted">Open this page from the link in your reset email.</p>
          ) : (
            <form onSubmit={save}>
              <label htmlFor="pw">New password</label>
              <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn primary block" type="submit" disabled={busy} style={{ marginTop: 20 }}>{busy ? 'Saving…' : 'Save password'}</button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
