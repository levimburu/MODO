'use client';

import { useEffect, useState } from 'react';
import { disablePush, enablePush, pushState, type PushState } from '@/lib/push';

// "Notifications" row for the Profile screens, and a banner for the order tracking screen.
export default function NotifyToggle({ userId, variant = 'row' }: { userId: string; variant?: 'row' | 'banner' }) {
  const [st, setSt] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { pushState().then(setSt).catch(() => setSt('unsupported')); }, []);

  async function flip() {
    setBusy(true); setErr('');
    try { setSt(st === 'on' ? await disablePush() : await enablePush(userId)); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Could not change notifications.'); }
    setBusy(false);
  }

  if (st === null) return null;
  if (variant === 'banner') {
    if (st === 'on' || st === 'unsupported') return null;
    return (
      <div className="nt-banner">
        <span className="nt-ic" aria-hidden="true">🔔</span>
        <span className="nt-tx"><b>Get updates on your phone</b><small>{st === 'blocked' ? 'Notifications are blocked. Allow them in your browser settings.' : 'We will tell you when your rider accepts, picks up and delivers.'}</small></span>
        {st === 'off' && <button type="button" className="btn small primary" disabled={busy} onClick={flip}>Turn on</button>}
      </div>
    );
  }
  return (
    <>
      <button type="button" className="pf-row" onClick={flip} disabled={busy || st === 'unsupported' || st === 'blocked'}>
        <span className="pf-ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4" /></svg></span>
        <b>Notifications</b>
        <span className="pf-val">{st === 'on' ? 'On' : st === 'blocked' ? 'Blocked in browser' : st === 'unsupported' ? 'Not supported here' : 'Off'}</span>
      </button>
      {err && <p className="error" style={{ margin: '4px 20px' }}>{err}</p>}
    </>
  );
}
