'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, ItemType, Order, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';
import { IconArrow, IconCheck, IconPin, IconShield, ITEM_COLOR, ITEM_ICON } from '@/components/Icons';

const ACTIVE = ['new', 'assigned', 'picked_up'];
const PROGRESS: Record<string, number> = { new: 15, assigned: 40, picked_up: 72 };

function repeatHref(o: Order): string {
  const q = new URLSearchParams({
    type: o.item_type,
    pl: o.pickup_label,
    pa: String(o.pickup_lat),
    pg: String(o.pickup_lng),
    dl: o.drop_label,
    da: String(o.drop_lat),
    dg: String(o.drop_lng),
  });
  return `/request?${q.toString()}`;
}

function placeHref(o: Order): string {
  const q = new URLSearchParams({ dl: o.drop_label, da: String(o.drop_lat), dg: String(o.drop_lng) });
  return `/request?loc=pickup&${q.toString()}`;
}

export default function OrdersPage() {
  const { profile, error: profileError } = useProfile(['customer']);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase().from('orders').select('*').order('created_at', { ascending: false }).limit(50);
    if (err) setError(err.message);
    else setOrders(data as Order[]);
  }, []);

  useEffect(() => {
    if (!profile) return;
    load();
    const ch = supabase()
      .channel('my-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe();
    return () => {
      supabase().removeChannel(ch);
    };
  }, [profile, load]);

  // The three places this customer has sent to most recently.
  const places = useMemo(() => {
    const seen = new Set<string>();
    const out: Order[] = [];
    for (const o of orders ?? []) {
      if (o.status === 'cancelled' || seen.has(o.drop_label)) continue;
      seen.add(o.drop_label);
      out.push(o);
      if (out.length === 3) break;
    }
    return out;
  }, [orders]);

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const first = profile.full_name?.split(' ')[0] ?? 'there';
  const initial = (profile.full_name ?? 'M').trim().charAt(0).toUpperCase();
  const active = (orders ?? []).filter((o) => ACTIVE.includes(o.status));
  const past = (orders ?? []).filter((o) => !ACTIVE.includes(o.status));
  const types = Object.keys(ITEM_LABEL) as ItemType[];

  return (
    <Shell profile={profile} bare>
      <div className="hm">
        <header className="hm-top">
          <div>
            <div className="hm-hey">Hey, {first}</div>
            <div className="hm-sub">Where are we delivering today?</div>
          </div>
          <Link href="/account" className="hm-avatar" aria-label="Account">{initial}</Link>
        </header>

        <div className="hm-hero" role="img" aria-label="A MODO rider on a scooter heading to a drop-off pin" />

        <section className="hm-where" aria-label="Request a delivery">
          <Link href="/request?loc=pickup" className="hm-stop">
            <span className="hm-dot a" aria-hidden="true" />
            <span className="hm-txt"><small>Pickup</small><b>My current location</b></span>
          </Link>
          <span className="hm-line" aria-hidden="true" />
          <Link href="/request" className="hm-stop">
            <span className="hm-dot b" aria-hidden="true"><IconPin size={14} color="#fff" /></span>
            <span className="hm-txt"><small>Drop-off</small><b className="ask">Where to?</b></span>
            <IconArrow size={20} color="#c2410c" />
          </Link>
          {places.length > 0 && (
            <div className="hm-chips" aria-label="Recent places">
              {places.map((o) => (
                <Link key={o.id} href={placeHref(o)} className="hm-chip"><IconPin size={14} color="#c2410c" />{o.drop_label}</Link>
              ))}
            </div>
          )}
        </section>

        {error && <p className="error" role="alert">{error}</p>}

        {active.map((o) => (
          <Link key={o.id} href={`/track/${o.id}`} className="live hm-live">
            <div className="row between nowrap">
              <span className="pill-live"><i />Live · Delivery #{o.id}</span>
              <span className="big-num">{STATUS_LABEL[o.status]}</span>
            </div>
            <div className="row nowrap" style={{ marginTop: 12, fontWeight: 600 }}>
              {o.pickup_label} <IconArrow size={18} color="#f97316" /> {o.drop_label}
            </div>
            <div className="bar"><div style={{ width: `${PROGRESS[o.status] ?? 10}%` }} /></div>
            <div className="hm-trk">Track on map <IconArrow size={16} color="#fff" /></div>
          </Link>
        ))}

        <h2 className="hm-h">Send something</h2>
        <div className="hm-types">
          {types.map((k) => {
            const Icon = ITEM_ICON[k];
            return (
              <Link key={k} href={`/request?type=${k}`} className="hm-type">
                <span className={`hm-ic c-${k}`}><Icon size={28} color={ITEM_COLOR[k]} /></span>
                {ITEM_LABEL[k]}
              </Link>
            );
          })}
        </div>

        <h2 className="hm-h">Recent deliveries</h2>
        {orders === null && !error && <p className="muted">Loading…</p>}
        {orders && past.length === 0 && <div className="hm-empty">Your deliveries will show up here. Tap Where to? to send your first one.</div>}
        {past.slice(0, 4).map((o) => {
          const Icon = ITEM_ICON[o.item_type];
          return (
            <div key={o.id} className="item">
              <Link href={`/track/${o.id}`} className={`ic c-${o.item_type}`} aria-label={`Open order ${o.id}`} style={{ width: 44, height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <Icon size={24} color={ITEM_COLOR[o.item_type]} />
              </Link>
              <div className="grow">
                <div style={{ fontWeight: 600 }}>{o.pickup_label} to {o.drop_label}</div>
                <div className="muted">
                  {ITEM_LABEL[o.item_type]} · {new Date(o.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })} · KES {o.fee_kes}
                  {o.status === 'cancelled' ? ' · Cancelled' : ''}
                </div>
              </div>
              <Link href={repeatHref(o)} className="btn outline small">Repeat</Link>
            </div>
          );
        })}

        <div className="hm-trust">
          <span><IconPin size={18} color="#c2410c" />Track live</span>
          <span><IconShield size={18} color="#c2410c" />Price upfront</span>
          <span><IconCheck size={18} color="#c2410c" />M-Pesa or cash</span>
        </div>
      </div>
    </Shell>
  );
}
