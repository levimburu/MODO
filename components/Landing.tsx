'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Key = 'town' | 'megacentre' | 'milimani' | 'tuwan' | 'kipsongo' | 'section6' | 'lessos';
const NODES: Record<Key, { x: number; y: number; short: string; label: string }> = {
  town: { x: 185, y: 128, short: 'TOWN CENTRE', label: 'Kitale Town Centre' },
  megacentre: { x: 145, y: 112, short: 'MEGA CENTRE', label: 'Mega Centre' },
  milimani: { x: 342, y: 66, short: 'MILIMANI', label: 'Milimani' },
  tuwan: { x: 82, y: 76, short: 'TUWAN WARD', label: 'Tuwan Ward' },
  kipsongo: { x: 64, y: 175, short: 'KIPSONGO', label: 'Kipsongo' },
  section6: { x: 346, y: 155, short: 'SECTION 6', label: 'Section 6' },
  lessos: { x: 392, y: 100, short: 'LESSOS', label: 'Lessos' },
};
const PICK_ORDER: Key[] = ['town', 'megacentre', 'milimani', 'tuwan', 'kipsongo', 'section6', 'lessos'];
const DROP_ORDER: Key[] = ['milimani', 'tuwan', 'town', 'megacentre', 'kipsongo', 'section6', 'lessos'];
const LOOKUP: Record<string, { fare: number; eta: string; dist: string }> = {
  'town-milimani': { fare: 150, eta: '11 mins', dist: '3.2 km' },
  'town-tuwan': { fare: 150, eta: '10 mins', dist: '2.9 km' },
  'town-kipsongo': { fare: 120, eta: '8 mins', dist: '2.1 km' },
  'town-section6': { fare: 150, eta: '12 mins', dist: '3.5 km' },
  'town-megacentre': { fare: 100, eta: '6 mins', dist: '1.2 km' },
  'town-lessos': { fare: 200, eta: '16 mins', dist: '5.1 km' },
};
const ERRANDS = [
  { type: 'Parcels', extra: 0 }, { type: 'Food', extra: 0 }, { type: 'Documents', extra: 0 }, { type: 'Shopping', extra: 50 },
];
const RESTS = [
  { slug: 'cherangany-grill', name: "Cherang'any Grill", short: "Cherang'any", eta: '20–35 min' },
  { slug: 'kitale-pizza-hub', name: 'Kitale Pizza Hub', short: 'Pizza Hub', eta: '20–35 min' },
  { slug: 'lucas-b', name: 'Lucas B', short: 'Lucas B', eta: '20–35 min' },
  { slug: 'wasikes-fish-spot', name: "Wasike's Fish Spot", short: 'Wasike’s', eta: '20–35 min' },
];
const FONTS =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

function lookup(p: Key, d: Key) {
  const direct = LOOKUP[`${p}-${d}`] || LOOKUP[`${d}-${p}`];
  if (direct) return direct;
  return p === d ? { fare: 100, eta: '6 mins', dist: '1.1 km' } : { fare: 170, eta: '14 mins', dist: '4.0 km' };
}

export default function Landing() {
  const [type, setType] = useState('Parcels');
  const [pick, setPick] = useState<Key>('town');
  const [drop, setDrop] = useState<Key>('milimani');
  const extra = ERRANDS.find((e) => e.type === type)!.extra;
  const info = lookup(pick, drop);
  const fare = info.fare + extra;
  const o = NODES[pick];
  const d = NODES[drop];
  const mid = { x: Math.round((o.x + d.x) / 2 + 12), y: Math.round((o.y + d.y) / 2 + 10) };
  const pathD = `M ${o.x} ${o.y} L ${mid.x} ${mid.y} L ${d.x} ${d.y}`;

  const riderRef = useRef<SVGGElement>(null);
  const pts = useRef([o, mid, d]);
  pts.current = [o, mid, d];
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seg = 0;
    let t = 0.35;
    const id = setInterval(() => {
      const r = riderRef.current;
      if (!r) return;
      t += 0.008;
      if (t >= 1) { t = 0; seg = (seg + 1) % 2; }
      const a = pts.current[seg];
      const b = pts.current[seg + 1];
      r.setAttribute('transform', `translate(${(a.x + (b.x - a.x) * t).toFixed(1)}, ${(a.y + (b.y - a.y) * t).toFixed(1)})`);
    }, 45);
    return () => clearInterval(id);
  }, []);

  const swap = () => { setPick(drop); setDrop(pick); };

  return (
    <div className="mp">
      <link rel="stylesheet" href={FONTS} />

      <div className="mp-ticker">
        <div className="mp-wrap mp-tickin">
          <div><span className="mp-promo-tag">Promo</span><b>First delivery free until 31 December</b><span className="dim"> — Applied automatically across Kitale.</span></div>
          <span className="mp-mono"><i className="mp-dot" /> KITALE DISPATCH</span>
        </div>
      </div>

      <header className="mp-head">
        <div className="mp-wrap mp-headin">
          <a href="#top" className="mp-brand">
            <span className="mp-logo">MODO<span>.</span></span>
            <span className="mp-chip">Kitale, Kenya</span>
          </a>
          <nav className="mp-nav" aria-label="Main">
            <a href="#errands">What we carry</a>
            <a href="#restaurants">Kitale favourites</a>
            <a href="#how-it-works">How it works</a>
            <a href="#merchants">For shops</a>
          </nav>
          <div className="mp-headr">
            <Link href="/login" className="mp-signin">Sign in</Link>
            <Link href="/request" className="mp-btn mp-reqbtn">Request a delivery <Arrow /></Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="mp-hero" id="top">
        <div className="mp-mmap" aria-hidden="true">
          <div className="mp-mtop">
            <span className="mp-mpill"><i /> First delivery free until 31 Dec</span>
            <span className="mp-mbadge">{info.dist} · route preview</span>
          </div>
          <svg viewBox="0 0 440 230" preserveAspectRatio="xMidYMid slice">
            <defs><pattern id="mGrid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(20,19,17,0.05)" strokeWidth="1" /></pattern></defs>
            <rect width="440" height="230" fill="#EAE4D7" /><rect width="440" height="230" fill="url(#mGrid)" />
            <path d="M 285 18 Q 375 14 415 62 Q 422 108 355 112 Q 290 105 285 18 Z" fill="rgba(31,110,74,0.12)" stroke="rgba(31,110,74,0.28)" />
            <path d="M 18 195 L 185 128 L 425 96" fill="none" stroke="#FAF8F4" strokeWidth="9" strokeLinecap="round" />
            <path d="M 162 14 L 185 128 L 214 215" fill="none" stroke="#FAF8F4" strokeWidth="7.5" strokeLinecap="round" />
            <path d="M 65 72 L 365 162" fill="none" stroke="#FAF8F4" strokeWidth="5.5" strokeLinecap="round" />
            <g fontFamily="JetBrains Mono, monospace" fontSize="8" fill="rgba(20,19,17,0.48)">
              <text x="322" y="46" fontWeight="600" letterSpacing="0.8">MILIMANI</text>
              <text x="34" y="156">KIPSONGO</text><text x="58" y="64">TUWAN</text><text x="122" y="102">MEGA CENTRE</text><text x="326" y="172">SECTION 6</text>
            </g>
            <path d={pathD} fill="none" stroke="rgba(232,83,26,0.25)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d={pathD} fill="none" stroke="#E8531A" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" strokeLinejoin="round" className="mp-flow" />
            <g transform={`translate(${o.x}, ${o.y})`}><circle r="9" fill="rgba(20,19,17,0.14)" /><circle r="4.5" fill="#141311" stroke="#F7F4EE" strokeWidth="1.8" /><rect x="-36" y="10" width="72" height="16" rx="5" fill="#141311" /><text y="21" textAnchor="middle" fill="#F7F4EE" fontFamily="JetBrains Mono, monospace" fontSize="7.8" fontWeight="600">{o.short}</text></g>
            <g transform={`translate(${d.x}, ${d.y})`}><circle r="10" fill="rgba(31,110,74,0.22)" /><circle r="5" fill="#1F6E4A" stroke="#F7F4EE" strokeWidth="1.8" /><rect x="-32" y="-24" width="64" height="16" rx="5" fill="#1F6E4A" /><text y="-13" textAnchor="middle" fill="#F7F4EE" fontFamily="JetBrains Mono, monospace" fontSize="7.8" fontWeight="600">{d.short}</text></g>
            <g ref={riderRef} transform={`translate(${mid.x}, ${mid.y})`}><circle r="14" fill="rgba(232,83,26,0.28)" className="mp-ring" /><circle r="9.5" fill="#E8531A" stroke="#F7F4EE" strokeWidth="2" /><circle r="2.5" fill="#F7F4EE" /></g>
          </svg>
        </div>

        <div className="mp-sheet">
          <div className="mp-grab" />
          <div className="mp-wrap mp-herogrid">
            <div className="mp-herocopy">
              <div className="mp-badge"><i /> First delivery free until 31 December</div>
              <h1>Send anything across Kitale, <em>tracked live.</em></h1>
              <p className="mp-lead">Request a local rider in under a minute, watch them move across town on your phone, and pay when it arrives.</p>

              <div className="mp-slip">
                <div className="mp-tabs">
                  {ERRANDS.map((e) => (
                    <button key={e.type} type="button" onClick={() => setType(e.type)} className={type === e.type ? 'on' : ''}>{e.type}</button>
                  ))}
                </div>
                <div className="mp-route">
                  <div className="mp-rrow">
                    <span className="mp-pin a" />
                    <label>
                      <small>Collect from</small>
                      <select className="mp-dsel" value={pick} onChange={(e) => setPick(e.target.value as Key)}>
                        {PICK_ORDER.map((k) => <option key={k} value={k}>{NODES[k].label}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="mp-rline" />
                  <div className="mp-rrow">
                    <span className="mp-pin b"><svg width="16" height="16" viewBox="0 0 24 24" fill="#E8531A"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" /></svg></span>
                    <label>
                      <small>Deliver to</small>
                      <select className="mp-dsel" value={drop} onChange={(e) => setDrop(e.target.value as Key)}>
                        {DROP_ORDER.map((k) => <option key={k} value={k}>{NODES[k].label}</option>)}
                      </select>
                    </label>
                  </div>
                  <button type="button" onClick={swap} className="mp-swap" aria-label="Swap pickup and drop-off" title="Swap pickup and drop-off">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></svg>
                  </button>
                </div>
                <div className="mp-ticket">
                  <span className="notch l" /><span className="notch r" />
                  <div>
                    <div className="mp-fareline"><b>KES {fare}</b><em>~{info.eta}</em></div>
                    <p>Estimate · exact price shown before you confirm · 1st delivery free</p>
                  </div>
                  <Link href="/request" className="mp-cta">Request rider <span aria-hidden="true">→</span></Link>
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
                      <button type="button" onClick={() => setDrop('tuwan')}>📍 Near Tuwan Ward</button>
                      <button type="button" onClick={() => setDrop('milimani')}>📍 Milimani</button>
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
        </div>
      </section>

      {/* ERRANDS */}
      <section id="errands" className="mp-sec">
        <div className="mp-wrap">
          <div className="mp-sechead">
            <div>
              <span className="mp-eyebrow o">Four errands, one rider</span>
              <h2>What can we carry?</h2>
            </div>
            <p>Whether it is a signed agreement across town or supper from your favourite kitchen, a local MODO rider handles it door to door.</p>
          </div>
          <div className="mp-cards4">
            <Link href="/request" className="mp-card"><div><span className="mp-ic o"><Svg d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.3 7l8.7 5 8.7-5 M12 22V12" /></span><h3>Parcels</h3><p>Boxes, bags, spare parts, and anything that fits safely on a motorbike.</p></div><div className="mp-cardft"><span>From KES 150</span><span className="go">Request →</span></div></Link>
            <Link href="/request" className="mp-card"><div><span className="mp-ic i"><Svg d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z M14 2v6h6 M8 13h8 M8 17h5" /></span><h3>Documents</h3><p>Letters, legal forms, and certificates handed over directly in person.</p></div><div className="mp-cardft"><span>In-person handoff</span><span className="go">Request →</span></div></Link>
            <Link href="/shopping" className="mp-card"><div><span className="mp-ic g"><Svg d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z M3 6h18 M16 10a4 4 0 0 1-8 0" /></span><h3>Shopping</h3><p>Tell a rider what you need from the supermarket or pharmacy and they shop for you.</p></div><div className="mp-cardft"><span>Custom errand list</span><span className="go">Request →</span></div></Link>
            <Link href="/food" className="mp-card"><div><span className="mp-ic a"><Svg d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></span><h3>Food</h3><p>Order from popular Kitale kitchens and restaurants, delivered to your gate.</p></div><div className="mp-cardft"><span>Local restaurants</span><span className="go">Order →</span></div></Link>
          </div>
        </div>
      </section>

      {/* RESTAURANTS */}
      <section id="restaurants" className="mp-fav">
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
            <div><span className="mp-pi g">🛡️</span><div><h4>Private</h4><p>Your rider&apos;s live link is active only while your delivery is in progress.</p></div></div>
          </div>
        </div>
      </section>

      {/* MERCHANTS */}
      <section id="merchants" className="mp-merch">
        <div className="mp-wrap">
          <div className="mp-mband dark">
            <div className="mp-mgrid" />
            <div className="mp-mtext">
              <span className="mp-eyebrow o">For Kitale businesses</span>
              <h2>Own a shop in Kitale?</h2>
              <p>Let MODO handle your customer deliveries so you can stay behind the counter. Create an account and send your first order today.</p>
            </div>
            <Link href="/login" className="mp-mbtn dark">Get started →</Link>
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
        <p className="mp-copy">© 2026 MODO Deliveries · Kitale</p>
      </footer>
    </div>
  );
}

function Arrow() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;
}
function Svg({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}
function Ico({ d }: { d: string }) {
  return <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={d} /></svg>;
}
