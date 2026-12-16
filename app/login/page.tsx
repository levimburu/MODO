'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { setRemember, supabase } from '@/lib/supabase';
import { homeFor, Role } from '@/lib/types';

const G = (p: { children: React.ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.children}</svg>
);
const MailIcon = () => <G><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7l8.5 6 8.5-6" /></G>;
const LockIcon = () => <G><rect x="5" y="11" width="14" height="9" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></G>;
const UserIcon = () => <G><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></G>;
const PhoneIcon = () => <G><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></G>;
const EyeIcon = ({ off }: { off: boolean }) => (
  <G>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </G>
);
const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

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
  const [showPw, setShowPw] = useState(false);
  const [keep, setKeep] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function goHome(userId: string) {
    let { data } = await supabase().from('profiles').select('role, phone').eq('id', userId).maybeSingle();
    if (!data) {
      await supabase().rpc('ensure_my_profile');
      ({ data } = await supabase().from('profiles').select('role, phone').eq('id', userId).maybeSingle());
    }
    const role = (data?.role as Role) ?? 'customer';
    // Customers who signed up with Google have no phone number yet: ask for it first.
    if (role === 'customer' && !data?.phone) {
      router.replace('/welcome');
      return;
    }
    router.replace(homeFor(role));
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
    if (provider === 'apple' && process.env.NEXT_PUBLIC_ENABLE_APPLE !== 'true') {
      setError('Apple sign-in is coming soon. Use Google or your email for now.');
      return;
    }
    setRemember(keep);
    const { error: err } = await supabase().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (err) {
      setError(
        /not enabled|unsupported provider/i.test(err.message)
          ? `${provider === 'google' ? 'Google' : 'Apple'} sign-in is coming soon. Use your email for now.`
          : err.message,
      );
    }
  }

  async function forgot() {
    setError(null);
    setNotice(null);
    if (!email) {
      setError('Type your email first, then tap Forgot password.');
      return;
    }
    const { error: err } = await supabase().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` });
    if (err) setError(err.message);
    else setNotice('If that email has an account, a reset link is on its way.');
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    setRemember(keep);
    try {
      if (mode === 'signup') {
        const { data, error: err } = await supabase().auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, phone } },
        });
        if (err) throw err;
        if (data.session && data.user) await goHome(data.user.id);
        else setNotice('Check your email to confirm your account, then log in.');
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
    <div className="lg">
      <div className="lg-hero">
        <div className="lg-logo">MODO<span>.</span></div>
      </div>

      <main className="lg-sheet">
        <div className="lg-dlogo" aria-hidden="true"><i />MODO</div>
        <h1>{signin ? 'Welcome Back' : 'Create Account'}</h1>
        <p className="lg-sub">{signin ? 'Please enter your details to sign in' : 'Fill in your details to get started'}</p>
        <form onSubmit={submit}>
          {!signin && (
            <>
              <div className="lg-g"><label className="lg-lbl" htmlFor="lg-name">Full name</label>
            <div className="lg-field">
                <UserIcon />
                <input id="lg-name" aria-label="Full name" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" />
              </div></div>
              <div className="lg-g"><label className="lg-lbl" htmlFor="lg-phone">Phone number</label>
            <div className="lg-field">
                <PhoneIcon />
                <input id="lg-phone" aria-label="Phone number" type="tel" placeholder="Phone number (07XX XXX XXX)" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" />
              </div></div>
            </>
          )}
          <div className="lg-g"><label className="lg-lbl" htmlFor="lg-email">Email address</label>
            <div className="lg-field">
            <MailIcon />
            <input id="lg-email" aria-label="Email" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div></div>
          <div className="lg-g"><label className="lg-lbl" htmlFor="lg-pw">Password</label>
            <div className="lg-field">
            <LockIcon />
            <input id="lg-pw" aria-label="Password" type={showPw ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={signin ? undefined : 8} autoComplete={signin ? 'current-password' : 'new-password'} />
            <button type="button" className="lg-eye" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'}>
              <EyeIcon off={showPw} />
            </button>
          </div></div>

          <div className="lg-row">
            <label className="lg-check">
              <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
              <span className="box" aria-hidden="true" />
              Keep me signed in
            </label>
            {signin && <button type="button" className="lg-link" onClick={forgot}>Forgot Password?</button>}
          </div>

          {error && <p className="error" role="alert">{error}</p>}
          {notice && <p className="notice">{notice}</p>}

          <button className="lg-main" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : signin ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <div className="lg-or">Or Continue With</div>
        <div className="lg-social">
          <button type="button" onClick={() => social('google')}><GoogleG /> <span className="lg-t">Google</span></button>
          <button type="button" onClick={() => social('apple')}><AppleLogo /> <span className="lg-t">Apple</span></button>
        </div>

        <p className="lg-switch">
          {signin ? "Don't have any account?" : 'Already have an account?'}{' '}
          <button type="button" className="lg-link" onClick={() => { setMode(signin ? 'signup' : 'signin'); setError(null); setNotice(null); }}>
            {signin ? 'Sign Up' : 'Log In'}
          </button>
        </p>
      </main>
    </div>
  );
}
