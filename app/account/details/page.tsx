'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import Shell from '@/components/Shell';
import { RIBack, RIChevron, RILock, RILogout, RIMail, RIPhone, RIUser } from '@/components/RowIcons';
import PageSkeleton from '@/components/Skeleton';

export default function AccountDetails() {
  const router = useRouter();
  const { profile, error } = useProfile();
  const [email, setEmail] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneNow, setPhoneNow] = useState<string | null | undefined>(undefined);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase().auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;

  const shownPhone = phoneNow === undefined ? profile.phone : phoneNow;

  async function savePhone(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const v = phone.trim();
    if (v.length < 9) {
      setErr('Enter a valid phone number.');
      return;
    }
    const { error: uErr } = await supabase().from('profiles').update({ phone: v }).eq('id', profile!.id);
    if (uErr) {
      setErr(uErr.message);
      return;
    }
    setPhoneNow(v);
    setEditPhone(false);
    setMsg('Phone number saved.');
  }

  async function changePassword() {
    setErr(null);
    setMsg(null);
    if (!email) {
      setErr('No email on this account.');
      return;
    }
    const { error: rErr } = await supabase().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` });
    if (rErr) setErr(rErr.message);
    else setMsg(`We sent a link to ${email}. Open it to set a new password.`);
  }

  async function signOut() {
    await supabase().auth.signOut();
    router.replace('/login');
  }

  return (
    <Shell profile={profile} bare>
      <div className="pf-page">
        <header className="pf-bar">
          <Link href="/account" className="pf-back" aria-label="Back"><RIBack /></Link>
          <h1>Account</h1>
        </header>
        <div className="pf-list">
          <div className="pf-info"><RIUser size={24} /><span>{profile.full_name ?? 'MODO user'}</span></div>
          <div className="pf-info"><RIMail size={24} /><span>{email ?? '…'}</span></div>
          {shownPhone && <div className="pf-info"><RIPhone size={24} /><span>{shownPhone}</span></div>}
          <button type="button" className="pf-row" onClick={changePassword}><span className="pf-ic"><RILock /></span><b>Change password</b><RIChevron /></button>
          <button type="button" className="pf-row" onClick={() => { setEditPhone((v) => !v); setPhone(shownPhone ?? ''); }}>
            <span className="pf-ic"><RIPhone /></span><b>Change phone number</b>
            <RIChevron />
          </button>
          {editPhone && (
            <form className="pf-edit" onSubmit={savePhone}>
              <label htmlFor="ph">Phone number</label>
              <input id="ph" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XX XXX XXX" autoComplete="tel" />
              <button type="submit" className="btn block">Save number</button>
            </form>
          )}
          <button type="button" className="pf-row" onClick={signOut}><span className="pf-ic"><RILogout /></span><b>Log out</b></button>
          {msg && <p className="pf-msg" role="status">{msg}</p>}
          {err && <p className="error" role="alert" style={{ padding: '0 20px' }}>{err}</p>}
        </div>
      </div>
    </Shell>
  );
}
