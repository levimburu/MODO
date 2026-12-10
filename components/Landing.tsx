'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';

const ERRANDS = [
  { type: 'Parcels', base: 150 },
  { type: 'Food', base: 150 },
  { type: 'Documents', base: 150 },
  { type: 'Shopping', base: 200 },
];
const PICKUPS = [
  ['Kitale Town Centre', 0], ['Mega Centre', 30], ['Milimani', 40], ['Tuwan Ward', 50],
  ['Kipsongo', 50], ['Section 6', 60], ['Lessos', 80],
] as const;
const DROPS = [
  ['Milimani', 40], ['Tuwan Ward', 50], ['Kitale Town Centre', 0], ['Mega Centre', 30],
  ['Kipsongo', 50], ['Section 6', 60], ['Lessos', 80],
] as const;

const RESTS = [
  { slug: 'cherangany-grill', name: "Cherang'any Grill", short: "Cherang'any", eta: '20–35 min' },
  { slug: 'kitale-pizza-hub', name: 'Kitale Pizza Hub', short: 'Pizza Hub', eta: '20–35 min' },
  { slug: 'lucas-b', name: 'Lucas B', short: 'Lucas B', eta: '20–35 min' },
  { slug: 'wasikes-fish-spot', name: "Wasike's Fish Spot", short: 'Wasike’s', eta: '20–35 min' },
];

const FONTS =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

export default function Landing() {
  const [type, setType] = useState('Parcels');
  const [pick, setPick] = useState(0);
  const [drop, setDrop] = useState(0);
  const base = ERRANDS.find((e) => e.type === type)!.base;
  const { fare, eta } = useMemo(() => {
    const a = PICKUPS[pick][1];
    const b = DROPS[drop][1];
    const total = base + Math.abs(a - b) + (a === b ? 0 : 20);
    return { fare: total, eta: Math.max(12, Math.round(total / 10)) };
  }, [base, pick, drop]);

  return (
    <div className="mp">
      <link rel="stylesheet" href={FONTS} />

      <header className="mp-head">
        <div className="mp-wrap mp-headin">
          <a href="#top" className="mp-brand">
            <span className="mp-logo">MODO<span>.</span></span>
            <span className="mp-chip">Kitale</span>
          </a>
          <nav className="mp-nav" aria-label="Main">
            <a href="#services">What we carry</a>
            <a href="#favourites">Kitale favourites</a>
            <a href="#how-it-works">How it works</a>
            <a href="#merchants">For shops</a>
          </nav>
          <div className="mp-headr">
            <Link href="/login" className="mp-signin">Sign in</Link>
            <Link href="/request" className="mp-btn">Request a delivery</Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="mp-hero" id="top">
        <div className="mp-wrap mp-herogrid">
          <div className="mp-herocopy">
            <div className="mp-badge"><i /> First delivery free until 31 December</div>
            <h1>Send anything across Kitale, <em>tracked live.</em></h1>
            <p className="mp-lead">Request a local rider in under a minute, watch them move across town on your phone, and pay when it arrives.</p>

            <div className="mp-calc">
              <div className="mp-tabs">
                {ERRANDS.map((e) => (
                  <button key={e.type} type="button" onClick={() => setType(e.type)} className={type === e.type ? 'on' : ''}>{e.type}</button>
                ))}
              </div>
              <div className="mp-selects">
                <label className="mp-sel">
                  <span>Collect from</span>
                  <select value={pick} onChange={(e) => setPick(+e.target.value)}>
                    {PICKUPS.map(([n], i) => <option key={n} value={i}>{n}</option>)}
                  </select>
                </label>
                <label className="mp-sel">
                  <span>Deliver to</span>
                  <select value={drop} onChange={(e) => setDrop(+e.target.value)}>
                    {DROPS.map(([n], i) => <option key={n} value={i}>{n}</option>)}
                  </select>
                </label>
              </div>
              <div className="mp-fare">
                <div>
                  <div className="mp-fareline"><b>KES {fare}</b><em>~{eta} mins</em></div>
                  <p>Estimate · exact price shown before you confirm · 1st delivery free</p>
                </div>
                <Link href="/request" className="mp-cta">Request this rider <Arrow /></Link>
              </div>
            </div>

            <div className="mp-trust">
              <span><b>✓</b> See the price first</span>
              <span><b>✓</b> Live rider tracking</span>
              <span><b>✓</b> Pay on delivery</span>
            </div>
          </div>

          <div className="mp-phonewrap">
            <div className="mp-glow" />
            <div className="mp-float f1"><i className="ping" /><div><b>Rider on the way</b><small>Follow every turn on the map</small></div></div>
            <div className="mp-float f2"><span className="tick">✓</span><div><b>Delivered</b><small>Phone notification sent</small></div></div>

            <div className="mp-phone">
              <div className="mp-sb1" /><div className="mp-sb2" /><div className="mp-sb3" />
              <div className="mp-screen">
                <div className="mp-apphead">
                  <div className="mp-status"><span>9:41</span><div className="mp-island" /><span className="mp-bat"><i /></span></div>
                  <div className="mp-approw">
                    <span className="mp-loc">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#E8531A" strokeWidth="2.3"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
                      Kitale, Kenya
                    </span>
                    <span className="mp-applogo">MODO<span>.</span></span>
                  </div>
                  <div className="mp-b2">
                    <Link href="/request" className="mp-bub bl">
                      <span className="mp-circ">
                        <svg viewBox="0 0 48 48" width="40" height="40" fill="none"><path d="M24 6L40 14.5V33.5L24 42L8 33.5V14.5L24 6Z" fill="#F26722" stroke="#141311" strokeWidth="2.2" strokeLinejoin="round" /><path d="M8 14.5L24 23L40 14.5" stroke="#141311" strokeWidth="2.2" strokeLinejoin="round" /><path d="M24 23V42" stroke="#141311" strokeWidth="2.2" /><path d="M16 10.2L32 18.7" stroke="#FFF4EC" strokeWidth="2.5" strokeLinecap="round" /></svg>
                      </span><span className="mp-lab">Parcel</span>
                    </Link>
                    <Link href="/food" className="mp-bub bl">
                      <span className="mp-circ">
                        <svg viewBox="0 0 48 48" width="40" height="40" fill="none"><path d="M11 22C11 14.8 16.8 10 24 10C31.2 10 37 14.8 37 22H11Z" fill="#F59E0B" stroke="#141311" strokeWidth="2.2" /><path d="M10 26.5C13 25 16 28 19 26.5C22 25 25 28 28 26.5C31 25 34 28 38 26.5" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" /><rect x="10" y="29.5" width="28" height="4.5" rx="2.2" fill="#7C2D12" stroke="#141311" strokeWidth="2" /><path d="M12 34.5H36C36 37.5 33.5 39 30 39H18C14.5 39 12 37.5 12 34.5Z" fill="#F59E0B" stroke="#141311" strokeWidth="2.2" /></svg>
                      </span><span className="mp-lab">Food</span>
                    </Link>
                  </div>
                  <div className="mp-b3">
                    <Link href="/request" className="mp-bub bs">
                      <span className="mp-circ">
                        <svg viewBox="0 0 36 36" width="28" height="28" fill="none"><rect x="8" y="6" width="16" height="22" rx="2.5" fill="#EFF6FF" stroke="#141311" strokeWidth="1.8" /><path d="M12 12H20M12 16H20M12 20H16" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" /><circle cx="24" cy="24" r="5" fill="#F26722" stroke="#141311" strokeWidth="1.6" /><path d="M22 24L23.4 25.4L26.2 22.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span><span className="mp-lab">Documents</span>
                    </Link>
                    <Link href="/shopping" className="mp-bub bs">
                      <span className="mp-circ">
                        <svg viewBox="0 0 36 36" width="28" height="28" fill="none"><path d="M10 14H26L24.5 28H11.5L10 14Z" fill="#2DD4BF" stroke="#141311" strokeWidth="1.8" strokeLinejoin="round" /><path d="M14 14V11C14 8.8 15.8 7 18 7C20.2 7 22 8.8 22 11V14" stroke="#141311" strokeWidth="1.8" strokeLinecap="round" /></svg>
                      </span><span className="mp-lab">Shopping</span>
                    </Link>
                    <Link href="/request" className="mp-bub bs">
                      <span className="mp-circ">
                        <svg viewBox="0 0 36 36" width="28" height="28" fill="none"><rect x="9" y="15" width="18" height="13" rx="2" fill="#FB7185" stroke="#141311" strokeWidth="1.8" /><rect x="7" y="11" width="22" height="4.5" rx="1.5" fill="#F43F5E" stroke="#141311" strokeWidth="1.8" /><path d="M18 11V28" stroke="#FFF1F2" strokeWidth="2" /></svg>
                      </span><span className="mp-lab">Other</span>
                    </Link>
                  </div>
                </div>

                <div className="mp-appbody">
                  <div className="mp-promo">
                    <div>
                      <span className="mp-tag">Kitale deliveries</span>
                      <h3>Send anything across town from KES 150</h3>
                      <p>See your rider live on the map.</p>
                      <Link href="/request" className="mp-mini">Send now →</Link>
                    </div>
                    <div className="mp-promoimg" />
                  </div>
                  <div>
                    <div className="mp-secrow"><h4>Hungry? Order from</h4><a href="#favourites">See all</a></div>
                    <div className="mp-r4">
                      {RESTS.map((r) => (
                        <Link href="/login" key={r.slug} className="mp-r">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/restaurants/logo-${r.slug}.png`} alt="" width={48} height={48} loading="lazy" />
                          <b>{r.short}</b><small>{r.eta}</small>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="mp-h4">Recent places &amp; destinations</h4>
                    <div className="mp-places">
                      <button type="button" onClick={() => setDrop(1)}>📍 Near Tuwan Ward</button>
                      <button type="button" onClick={() => setDrop(0)}>📍 Milimani</button>
                    </div>
                  </div>
                </div>

                <div className="mp-tabbar">
                  <span className="on"><Ico d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75" />Home<i /></span>
                  <span><Ico d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />Discover</span>
                  <span><Ico d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />Orders</span>
                  <span><Ico d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />Profile</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="mp-sec">
        <div className="mp-wrap">
          <div className="mp-sechead">
            <div>
              <span className="mp-eyebrow o">Four errands, one rider</span>
              <h2>What can we carry?</h2>
            </div>
            <p>Whether it is a signed agreement across town or supper from your favourite kitchen, a local MODO rider handles it door to door.</p>
          </div>
          <div className="mp-cards4">
            <Link href="/request" className="mp-card"><div><span className="mp-ic o">📦</span><h3>Parcels</h3><p>Boxes, bags, spare parts, and anything that fits safely on a motorbike.</p></div><div className="mp-cardft"><span>From KES 150</span><span className="go">Request →</span></div></Link>
            <Link href="/request" className="mp-card"><div><span className="mp-ic b">📄</span><h3>Documents</h3><p>Letters, legal forms, and certificates handed over directly in person.</p></div><div className="mp-cardft"><span>In-person handoff</span><span className="go">Request →</span></div></Link>
            <Link href="/shopping" className="mp-card"><div><span className="mp-ic g">🛍️</span><h3>Shopping</h3><p>Tell a rider what you need from the supermarket or pharmacy and they shop for you.</p></div><div className="mp-cardft"><span>Custom errand list</span><span className="go">Request →</span></div></Link>
            <Link href="/food" className="mp-card"><div><span className="mp-ic a">🍲</span><h3>Food</h3><p>Order from popular Kitale kitchens and restaurants, delivered to your gate.</p></div><div className="mp-cardft"><span>Local restaurants</span><span className="go">Order →</span></div></Link>
          </div>
        </div>
      </section>

      {/* FAVOURITES */}
      <section id="favourites" className="mp-fav">
        <div className="mp-wrap">
          <div className="mp-favhead">
            <span className="mp-eyebrow g">Local kitchens</span>
            <h2>Hungry? Order from Kitale favourites</h2>
            <p>Pick a restaurant. We collect from the kitchen and deliver straight to you.</p>
          </div>
          <div className="mp-favgrid">
            {RESTS.map((r) => (
              <Link href="/login" key={r.slug} className="mp-favcard">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/restaurants/logo-${r.slug}.png`} alt="" width={56} height={56} loading="lazy" />
                <div><h3>{r.name}</h3><span>{r.eta}</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how-it-works" className="mp-sec">
        <div className="mp-wrap">
          <div className="mp-sechead single">
            <div>
              <span className="mp-eyebrow o">Simple dispatch</span>
              <h2>How it works</h2>
              <p className="mp-sub">From request to doorstep in three straightforward steps.</p>
            </div>
          </div>
          <div className="mp-steps">
            <div><span className="mp-n">1</span><h3>Request</h3><p>Pick where to collect and where to deliver across Kitale. You see the exact price before you confirm.</p></div>
            <div><span className="mp-n">2</span><h3>A rider is assigned</h3><p>A nearby MODO rider accepts your delivery and heads straight to the pickup point.</p></div>
            <div><span className="mp-n">3</span><h3>Track it live</h3><p>Follow your rider live on the map and get a phone notification at every step.</p></div>
          </div>
          <div className="mp-pillars">
            <div><span className="mp-pi">⚡</span><div><h4>Fast</h4><p>Riders across Kitale estates and town centre, ready when you are.</p></div></div>
            <div><span className="mp-pi">📍</span><div><h4>Tracked</h4><p>Live location sharing for every active delivery until handoff.</p></div></div>
            <div><span className="mp-pi">🛡️</span><div><h4>Private</h4><p>Your rider&apos;s live link is active only while your delivery is in progress.</p></div></div>
          </div>
        </div>
      </section>

      {/* MERCHANTS */}
      <section id="merchants" className="mp-merch">
        <div className="mp-wrap">
          <div className="mp-mband">
            <div>
              <span className="mp-eyebrow w">For Kitale businesses</span>
              <h2>Own a shop in Kitale?</h2>
              <p>Let MODO handle your customer deliveries so you can stay behind the counter. Create an account and send your first order today.</p>
            </div>
            <Link href="/login" className="mp-mbtn">Get started →</Link>
          </div>
        </div>
      </section>

      <footer className="mp-foot">
        <div className="mp-logo big">MODO<span>.</span></div>
        <p>Delivery for Kitale, Kenya.</p>
        <div className="mp-footlinks">
          <Link href="/request">Request a delivery</Link>
          <Link href="/login">Sign in</Link>
          <Link href="/login">Partner shops</Link>
        </div>
        <p className="mp-copy">© 2026 MODO Deliveries</p>
      </footer>

      {/* sticky mobile bar */}
      <div className="mp-sticky">
        <div><small>Kitale dispatch</small><b>KES {fare} · ~{eta} mins</b></div>
        <Link href="/request" className="mp-btn">Request a rider</Link>
      </div>
    </div>
  );
}

function Arrow() {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>;
}
function Ico({ d }: { d: string }) {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>;
}
