'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, ItemType, Order, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';
import Scooter from '@/components/Scooter';
import { IconArrow, ITEM_COLOR, ITEM_ICON } from '@/components/Icons';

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

  if (profileError) return <main className="page"><p className="error">{profileError}</p></main>;
  if (!profile) return <main className="page"><p className="muted">Loading…</p></main>;

  const first = profile.full_name?.split(' ')[0] ?? 'there';
  const active = (orders ?? []).filter((o) => ACTIVE.includes(o.status));
  const past = (orders ?? []).filter((o) => !ACTIVE.includes(o.status));
  const types = Object.keys(ITEM_LABEL) as ItemType[];

  return (
    <Shell profile={profile}>
      <div className="banner">
        <div className="copy">
          <div className="hey">Hey {first}</div>
          <h1>Send anything across Kitale</h1>
          <Link href="/request" className="btn white small">
            Request now <IconArrow size={16} color="#c2410c" />
          </Link>
        </div>
        <div className="art"><Scooter width={170} /></div>
      </div>

      <div className="sec" style={{ marginTop: 0 }}><h2>What are we sending?</h2></div>
      <div className="tiles">
        {types.map((k) => {
          const Icon = ITEM_ICON[k];
          return (
            <Link key={k} href={`/request?type=${k}`} className="tile">
              <span className={`ic c-${k}`}><Icon size={28} color={ITEM_COLOR[k]} /></span>
              {ITEM_LABEL[k]}
            </Link>
          );
        })}
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {active.map((o) => (
        <Link key={o.id} href={`/track/${o.id}`} className="live">
          <div className="row between nowrap">
            <span className="pill-live"><i />Live · Delivery #{o.id}</span>
            <span className="big-num">{STATUS_LABEL[o.status]}</span>
          </div>
          <div className="row nowrap" style={{ marginTop: 12, fontWeight: 600 }}>
            {o.pickup_label} <IconArrow size={18} color="#f97316" /> {o.drop_label}
          </div>
          <div className="bar"><div style={{ width: `${PROGRESS[o.status] ?? 10}%` }} /></div>
          <div className="muted" style={{ marginTop: 10 }}>Track on map</div>
        </Link>
      ))}

      <div className="sec"><h2>Recent deliveries</h2></div>
      {orders === null && !error && <p className="muted">Loading…</p>}
      {orders && past.length === 0 && <div className="card empty">No deliveries yet. Request your first one.</div>}
      {past.slice(0, 8).map((o) => {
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
    </Shell>
  );
}
