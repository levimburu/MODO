'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { homeFor, Role } from '@/lib/types';
import { Logo } from '@/components/Shell';
import Scooter from '@/components/Scooter';

const APPLE_ENABLED = process.env.NEXT_PUBLIC_ENABLE_APPLE === 'true';

const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

const AppleLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
);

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
    router.replace(homeFor((data?.role as Role) ?? 'customer'));
  }

  // Already signed in, or just back from Google/Apple: go to the right home screen.
  useEffect(() => {
    const { data: sub } = supabase().auth.onAuthStateChange((_event, session) => {
      if (session?.user) goHome(session.user.id);
    });
    supabase().auth.getSession().then(({ data }) => {
      if (data.session?.user) goHome(data.session.user.id);
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function social(provider: 'google' | 'apple') {
    setError(null);
    setNotice(null);
    const { error: err } = await supabase().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (err) {
      setError(
        /not enabled|unsupported provider/i.test(err.message)
          ? `${provider === 'google' ? 'Google' : 'Apple'} sign-in is not switched on yet. Use your email for now.`
          : err.message,
      );
    }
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

  const signin = mode === 'signin';

  return (
    <div className="authwrap">
      <div className="authtop">
        <Logo />
        <p>Send anything across Kitale.</p>
        <div className="art"><Scooter width={190} /></div>
      </div>
      <main className="authsheet">
        <h1>{signin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="sub">{signin ? 'Sign in to request and track deliveries.' : 'It takes less than a minute.'}</p>

        <form onSubmit={submit}>
          {!signin && (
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
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={signin ? 'current-password' : 'new-password'} />
          {error && <p className="error" role="alert">{error}</p>}
          {notice && <p className="notice">{notice}</p>}
          <button className="btn primary big block" type="submit" disabled={busy} style={{ marginTop: 20 }}>
            {busy ? 'Please wait…' : signin ? 'Log in' : 'Create account'}
          </button>
        </form>

        <div className="divider">Or continue with</div>
        <div className={APPLE_ENABLED ? 'social two' : 'social'}>
          <button type="button" className="btn social-btn" onClick={() => social('google')}><GoogleG /> Google</button>
          {APPLE_ENABLED && (
            <button type="button" className="btn social-btn" onClick={() => social('apple')}><AppleLogo /> Apple</button>
          )}
        </div>

        <p className="authswitch">
          {signin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button type="button" className="linkbtn" style={{ color: 'var(--orange-dark)', display: 'inline', fontWeight: 600 }} onClick={() => setMode(signin ? 'signup' : 'signin')}>
            {signin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </main>
    </div>
  );
}
