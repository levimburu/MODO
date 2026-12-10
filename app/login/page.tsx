'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { homeFor, Role } from '@/lib/types';
import { Logo } from '@/components/Shell';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function goHome(userId: string) {
    const { data } = await supabase().from('profiles').select('role').eq('id', userId).single();
    router.replace(homeFor(((data?.role as Role) ?? 'customer')));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'signup') {
        const { data, error: err } = await supabase().auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, phone } },
        });
        if (err) throw err;
        if (data.session && data.user) await goHome(data.user.id);
        else setNotice('Check your email to confirm your account, then sign in.');
      } else {
        const { data, error: err } = await supabase().auth.signInWithPassword({ email, password });
        if (err) throw err;
        await goHome(data.user.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <Logo />
      </header>
      <main className="page" style={{ maxWidth: 440 }}>
        <div className="card">
          <h1>{mode === 'signin' ? 'Sign in' : 'Create your account'}</h1>
          <form onSubmit={submit}>
            {mode === 'signup' && (
              <>
                <label htmlFor="name">Full name</label>
                <input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" />
                <label htmlFor="phone">Phone number</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" placeholder="07XX XXX XXX" />
              </>
            )}
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
            {error && <p className="error" role="alert">{error}</p>}
            {notice && <p className="notice">{notice}</p>}
            <button className="btn primary" type="submit" disabled={busy} style={{ width: '100%', marginTop: 20 }}>
              {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>
          <p className="muted" style={{ textAlign: 'center', marginBottom: 0 }}>
            {mode === 'signin' ? 'New to MODO?' : 'Already have an account?'}{' '}
            <button type="button" className="linkbtn" style={{ color: 'var(--orange-dark)', display: 'inline' }} onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
              {mode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </main>
    </>
  );
}
