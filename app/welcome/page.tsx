'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { homeFor, Role } from '@/lib/types';
import { normalizeKenyanPhone } from '@/lib/phone';

const G = ({ children }: { children: React.ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

// Shown once after someone signs up with Google: asks for the details Google doesn't give us.
export default function WelcomePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase().auth.getSession();
      const user = data.session?.user;
      if (!user) {
        router.replace('/login');
        return;
      }
      setUserId(user.id);
      let { data: p } = await supabase().from('profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle();
      if (!p) {
        await supabase().rpc('ensure_my_profile');
        ({ data: p } = await supabase().from('profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle());
      }
      if (p && (p.role !== 'customer' || p.phone)) {
        router.replace(homeFor((p.role as Role) ?? 'customer'));
        return;
      }
      setFullName(p?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined) ?? '');
      setReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const name = fullName.trim();
    const num = normalizeKenyanPhone(phone);
    if (name.length < 2) return setError('Please enter your full name.');
    if (!num) return setError('Enter a valid Kenyan phone number, like 0712 345 678.');
    if (!userId) return;
    setBusy(true);
    const { error: err } = await supabase().from('profiles').update({ full_name: name, phone: num }).eq('id', userId);
    setBusy(false);
    if (err) return setError(err.message);
    router.replace('/');
  }

  return (
    <div className="lg">
      <div className="lg-hero">
        <div className="lg-logo">MODO<span>.</span></div>
      </div>
      <main className="lg-sheet">
        <h1>Almost there</h1>
        <p className="lg-sub">Add your details so riders can reach you.</p>
        {!ready ? (
          <p className="lg-switch" style={{ textAlign: 'left' }}>Loading…</p>
        ) : (
          <form onSubmit={save}>
            <div className="lg-g"><label className="lg-lbl" htmlFor="wl-name">Full name</label>
              <div className="lg-field">
                <G><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></G>
                <input id="wl-name" aria-label="Full name" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" />
              </div></div>
            <div className="lg-g"><label className="lg-lbl" htmlFor="wl-phone">Phone number</label>
              <div className="lg-field">
                <G><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></G>
                <input id="wl-phone" aria-label="Phone number" type="tel" inputMode="tel" placeholder="Phone number (07XX XXX XXX)" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" />
              </div></div>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="lg-main" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
          </form>
        )}
      </main>
    </div>
  );
}
