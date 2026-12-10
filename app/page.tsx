import Link from 'next/link';
import { Logo } from '@/components/Shell';
import { IconBolt, IconBox, IconDoc, IconBag, IconBowl, IconPin, IconShield, IconArrow, IconCheck } from '@/components/Icons';

const RESTS = [
  { slug: 'cherangany-grill', name: "Cherang'any Grill" },
  { slug: 'kitale-pizza-hub', name: 'Kitale Pizza Hub' },
  { slug: 'lucas-b', name: 'Lucas B' },
  { slug: 'wasikes-fish-spot', name: "Wasike's Fish Spot" },
];

export default function Home() {
  return (
    <>
      <header className="lp-nav">
        <Logo />
        <nav aria-label="Main">
          <a href="#services" className="lp-link">Services</a>
          <a href="#how" className="lp-link">How it works</a>
          <Link href="/login" className="lp-link">Sign in</Link>
          <Link href="/request" className="btn primary lp-navbtn">Request a delivery</Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="lp-hero">
        <div className="lp-hero-in">
          <div className="lp-copy">
            <span className="lp-pill"><IconBolt size={16} color="#fdba74" /> Your first delivery is free until 31 December</span>
            <h1>Kitale&apos;s riders, <em>on your side.</em></h1>
            <p>Send a parcel, order food or get your shopping done. Watch your rider live on the map from pickup to doorstep.</p>

            <Link href="/request" className="lp-quick" aria-label="Request a delivery">
              <span className="lp-row"><i className="lp-d a" /><span><small>Pickup</small><b>Where from?</b></span></span>
              <span className="lp-row"><i className="lp-d b" /><span><small>Drop-off</small><b>Where to?</b></span></span>
              <span className="lp-go">See price <IconArrow size={18} color="#fff" /></span>
            </Link>
            <ul className="lp-trust">
              <li><IconCheck size={16} color="#fdba74" /> Price shown before you confirm</li>
              <li><IconCheck size={16} color="#fdba74" /> Deliveries from KES 150</li>
            </ul>
          </div>

          <div className="lp-visual">
            <div className="lp-blob" />
            <div className="lp-photo" role="img" aria-label="A MODO rider on a scooter delivering in Kitale" />
            <div className="lp-float lp-f1">
              <span className="lp-live"><i /> Live</span>
              <div><b>Rider is on the way</b><small>Follow every turn on the map</small></div>
            </div>
            <div className="lp-float lp-f2">
              <span className="lp-tick"><IconCheck size={16} color="#fff" /></span>
              <div><b>Delivered</b><small>We notify your phone</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES BENTO */}
      <section className="lp-sec" id="services">
        <h2 className="lp-h2">One rider. Every errand in town.</h2>
        <div className="lp-bento">
          <Link href="/request" className="lp-card parcel">
            <span className="lp-ic"><IconBox size={30} color="#c2410c" /></span>
            <h3>Parcels</h3>
            <p>Boxes, bags and anything that fits on a bike, from door to door.</p>
            <span className="lp-more">Send a parcel <IconArrow size={16} color="currentColor" /></span>
            <svg className="lp-art" viewBox="0 0 200 200" aria-hidden="true"><rect x="40" y="70" width="120" height="90" rx="14" fill="#fff" fillOpacity=".25" /><rect x="40" y="70" width="120" height="26" rx="12" fill="#fff" fillOpacity=".35" /><rect x="92" y="70" width="16" height="90" fill="#fff" fillOpacity=".5" /></svg>
          </Link>

          <Link href="/login" className="lp-card food">
            <span className="lp-ic"><IconBowl size={30} color="#b45309" /></span>
            <h3>Food from Kitale restaurants</h3>
            <p>Pick a place, we collect and bring it to you.</p>
            <div className="lp-logos">
              {RESTS.map((r) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={r.slug} src={`/restaurants/logo-${r.slug}.png`} alt={r.name} title={r.name} width={64} height={64} loading="lazy" />
              ))}
            </div>
            <span className="lp-more">Order food <IconArrow size={16} color="currentColor" /></span>
          </Link>

          <Link href="/request" className="lp-card docs">
            <span className="lp-ic"><IconDoc size={30} color="#1d4ed8" /></span>
            <h3>Documents</h3>
            <p>Letters, forms and certificates, handed over in person.</p>
            <span className="lp-more">Send documents <IconArrow size={16} color="currentColor" /></span>
          </Link>

          <Link href="/request" className="lp-card shop">
            <span className="lp-ic"><IconBag size={30} color="#15803d" /></span>
            <h3>Shopping</h3>
            <p>Share your list and budget. A rider shops and delivers.</p>
            <span className="lp-more">Start a list <IconArrow size={16} color="currentColor" /></span>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="lp-sec lp-how" id="how">
        <div className="lp-how-copy">
          <h2 className="lp-h2">Three steps. No guessing.</h2>
          <ol className="lp-tl">
            <li><span>1</span><div><h3>Request</h3><p>Choose pickup and drop-off. You see the price before you confirm.</p></div></li>
            <li><span>2</span><div><h3>A rider accepts</h3><p>A nearby MODO rider takes your delivery and heads to the pickup.</p></div></li>
            <li><span>3</span><div><h3>Track it live</h3><p>Follow the map and get a phone notification at every step.</p></div></li>
          </ol>
          <Link href="/request" className="btn primary big">Request a delivery</Link>
        </div>

        <div className="lp-phone" aria-hidden="true">
          <div className="lp-screen">
            <div className="lp-map">
              <svg viewBox="0 0 300 200" preserveAspectRatio="none">
                <path d="M30 170 C90 160 80 90 150 100 S230 60 270 30" fill="none" stroke="#F97316" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
                <circle cx="30" cy="170" r="9" fill="#0B1220" /><circle cx="270" cy="30" r="9" fill="#F97316" />
                <circle cx="150" cy="100" r="13" fill="#F97316" fillOpacity=".25" /><circle cx="150" cy="100" r="7" fill="#F97316" />
              </svg>
            </div>
            <div className="lp-toasts">
              <div><i className="ok" /><b>Rider accepted</b><small>Your rider is heading to pickup</small></div>
              <div><i className="ok" /><b>Parcel picked up</b><small>On the way to you</small></div>
              <div className="now"><i /><b>Arriving soon</b><small>Keep your phone nearby</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="lp-sec">
        <div className="lp-why">
          <div><span className="lp-ic sm"><IconBolt size={22} color="#c2410c" /></span><h3>Fast</h3><p>Riders across Kitale, ready when you are.</p></div>
          <div><span className="lp-ic sm"><IconPin size={22} color="#c2410c" /></span><h3>Tracked</h3><p>Live location for every active delivery.</p></div>
          <div><span className="lp-ic sm"><IconShield size={22} color="#c2410c" /></span><h3>Private</h3><p>Your rider&apos;s location is shared only while your delivery is on.</p></div>
        </div>
      </section>

      {/* SHOPS */}
      <section className="lp-sec">
        <div className="lp-shops">
          <div>
            <h2>Own a shop in Kitale?</h2>
            <p>Stay behind the counter while MODO riders handle your deliveries. Create an account and send your first one free this December.</p>
            <div className="lp-shop-cta">
              <Link href="/login" className="btn white big">Get started</Link>
              <Link href="/request" className="btn ghost big">Request a delivery</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-foot-in">
          <div><Logo /><p>Delivery for Kitale, Kenya.</p></div>
          <div className="lp-foot-links">
            <Link href="/request">Request a delivery</Link>
            <Link href="/login">Sign in</Link>
            <a href="#how">How it works</a>
          </div>
        </div>
        <small>© 2026 MODO Deliveries</small>
      </footer>
    </>
  );
}
