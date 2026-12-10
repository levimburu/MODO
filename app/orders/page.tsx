'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/lib/useProfile';
import { ITEM_LABEL, ItemType, Order, statusLabel } from '@/lib/types';
import Shell from '@/components/Shell';
import { IconArrow, IconPin, ITEM_COLOR, ITEM_ICON } from '@/components/Icons';
import { CAT_ART } from '@/components/CatArt';
import PageSkeleton, { ListSkeleton } from '@/components/Skeleton';
import RestAvatar from '@/components/Avatar';
import NotifyToggle from '@/components/NotifyToggle';
import { PROMO_TEXT, PROMO_TITLE, useFirstFree } from '@/lib/promo';
import type { Restaurant } from '@/lib/types';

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
  const [rests, setRests] = useState<Restaurant[]>([]);
  const firstFree = useFirstFree(profile?.id);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase().from('orders').select('*').order('created_at', { ascending: false }).limit(50);
    if (err) setError(err.message);
    else setOrders(data as Order[]);
  }, []);

  useEffect(() => {
    if (!profile) return;
    supabase().from('restaurants').select('*').eq('is_active', true).order('sort').limit(8).then(({ data }) => { if (data) setRests(data as Restaurant[]); });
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
  if (!profile) return <PageSkeleton variant="home" />;

  const first = profile.full_name?.split(' ')[0] ?? 'there';
  const active = (orders ?? []).filter((o) => ACTIVE.includes(o.status));
  const past = (orders ?? []).filter((o) => !ACTIVE.includes(o.status));
  const Cat = ({ k, cls }: { k: ItemType; cls?: string }) => {
    const Art = CAT_ART[k];
    return (
      <Link href={k === 'food' ? '/food' : k === 'shopping' ? '/shopping' : `/request?type=${k}`} className={`gv-b ${cls ?? ''}`}>
        <span className="gv-ring" aria-hidden="true" />
        <span className="gv-blob"><Art /></span>
        <span className="gv-lbl">{ITEM_LABEL[k]}</span>
      </Link>
    );
  };

  return (
    <Shell profile={profile} bare>
      <div className="gv">
        <section className="gv-top">
          <Link href="/request?loc=pickup" className="gv-pill" aria-label="Use my current location">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            <span>Kitale, Kenya</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </Link>

          <div className="gv-cats">
            <div className="gv-r1"><Cat k="parcel" cls="big" /><Cat k="food" cls="big low" /></div>
            <div className="gv-r2"><Cat k="documents" /><Cat k="shopping" cls="low" /><Cat k="other" /></div>
          </div>

          <svg className="gv-wave" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 18 C80 2 160 2 240 16 C310 28 360 24 400 12 V40 H0 Z" fill="#fff3e8" />
            <path d="M0 28 C90 10 170 12 250 26 C320 36 370 32 400 24 V40 H0 Z" fill="#fff" />
          </svg>
        </section>

        <section className="gv-body">
          {error && <p className="error" role="alert">{error}</p>}

          <div className="gv-main">
          {active.map((o) => (
            <Link key={o.id} href={`/track/${o.id}`} className="live hm-live">
              <div className="row between nowrap">
                <span className="pill-live"><i />Live · Delivery #{o.id}</span>
                <span className="big-num">{statusLabel(o)}</span>
              </div>
              <div className="row nowrap" style={{ marginTop: 12, fontWeight: 600 }}>
                {o.pickup_label} <IconArrow size={18} color="#f97316" /> {o.drop_label}
              </div>
              <div className="bar"><div style={{ width: `${PROGRESS[o.status] ?? 10}%` }} /></div>
              <div className="hm-trk">Track on map <IconArrow size={16} color="#fff" /></div>
            </Link>
          ))}

          {firstFree && (
            <Link href="/request" className="gv-free">
              <span className="gv-free-ic" aria-hidden="true">🎁</span>
              <span className="gv-free-tx"><b>{PROMO_TITLE}</b><small>{PROMO_TEXT}</small></span>
              <span className="gv-free-go"><IconArrow size={18} color="#fff" /></span>
            </Link>
          )}

          <Link href="/request" className="gv-promo big">
            <div className="gv-promo-t">
              <span className="gv-tag">Kitale deliveries</span>
              <strong>Send anything across town from KES 150</strong>
              <small>See your rider live on the map. Pay with M-Pesa or cash.</small>
              <span className="gv-cta">Send now <IconArrow size={16} color="#fff" /></span>
            </div>
            <div className="gv-promo-img" role="img" aria-label="A MODO rider heading to a drop-off pin" />
          </Link>

          <NotifyToggle userId={profile.id} variant="banner" />

          {rests.length > 0 && (
            <>
              <div className="gv-hrow"><h2 className="gv-h">Hungry? Order from</h2><Link href="/food" className="gv-more">See all</Link></div>
              <div className="gv-rests">
                {rests.map((x) => (
                  <Link key={x.id} href={`/restaurant/${x.slug}`} className="gv-rest">
                    <RestAvatar name={x.name} size={64} logoUrl={x.logo_url} />
                    <b>{x.name}</b>
                    <small>{x.prep_min}–{x.prep_min + 15} min</small>
                  </Link>
                ))}
              </div>
            </>
          )}

          </div>

          <div className="gv-side">
          {places.length > 0 && (
            <>
              <h2 className="gv-h">{first}, your recent places</h2>
              <div className="hm-chips gv-chips">
                {places.map((o) => (
                  <Link key={o.id} href={placeHref(o)} className="hm-chip"><IconPin size={14} color="#c2410c" />{o.drop_label}</Link>
                ))}
              </div>
            </>
          )}

          <h2 className="gv-h">Recent deliveries</h2>
          {orders === null && !error && <ListSkeleton />}
          {orders && past.length === 0 && (
            <div className="hm-empty">
              <b style={{ color: '#0b1220', display: 'block', marginBottom: 4 }}>No deliveries yet</b>
              Your deliveries will show up here.
              <Link href="/request" className="btn primary small" style={{ marginTop: 12, display: 'inline-flex' }}>Send your first delivery</Link>
            </div>
          )}
          {orders && orders.length === 0 && (
            <>
              <h2 className="gv-h">How MODO works</h2>
              <ol className="gv-how">
                <li><span>1</span><div><b>Choose what you need</b><small>Send a parcel, order food or ask a rider to shop for you.</small></div></li>
                <li><span>2</span><div><b>Watch your rider live</b><small>A rider accepts, collects your order and you follow them on the map.</small></div></li>
                <li><span>3</span><div><b>Pay M-Pesa or cash</b><small>Pay when it arrives. No surprises, the fee is shown before you order.</small></div></li>
              </ol>
            </>
          )}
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
                    {ITEM_LABEL[o.item_type]} · {new Date(o.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })} · KES {(o.fee_kes ?? 0) - (o.promo_discount_kes ?? 0)}
                    {o.status === 'cancelled' ? ' · Cancelled' : ''}
                  </div>
                </div>
                <Link href={repeatHref(o)} className="btn outline small">Repeat</Link>
              </div>
            );
          })}
          </div>
        </section>
      </div>
    </Shell>
  );
}
