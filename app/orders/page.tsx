'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, Order, STATUS_LABEL } from '@/lib/types';
import Shell from '@/components/Shell';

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

  const active = (orders ?? []).filter((o) => ['new', 'assigned', 'picked_up'].includes(o.status));
  const past = (orders ?? []).filter((o) => !['new', 'assigned', 'picked_up'].includes(o.status));

  const item = (o: Order) => (
    <Link key={o.id} href={`/track/${o.id}`} className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
      <div className="row between">
        <strong>#{o.id} · {o.pickup_label} to {o.drop_label}</strong>
        <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
      </div>
      <div className="muted">{ITEM_LABEL[o.item_type]} · KES {o.fee_kes} · {new Date(o.created_at).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}</div>
    </Link>
  );

  return (
    <Shell profile={profile}>
      <div className="row between">
        <h1>My orders</h1>
        <Link href="/request" className="btn primary">New delivery</Link>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {orders === null && !error && <p className="muted">Loading…</p>}
      {orders && orders.length === 0 && <div className="card empty">No deliveries yet. Request your first one.</div>}
      {active.length > 0 && <h2>Active</h2>}
      {active.map(item)}
      {past.length > 0 && <h2>Earlier</h2>}
      {past.map(item)}
    </Shell>
  );
}
