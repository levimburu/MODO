import Link from 'next/link';
import { Logo } from '@/components/Shell';
import { IconBolt, IconBox, IconDoc, IconBag, IconBowl, IconPin, IconShield, IconArrow, IconCheck } from '@/components/Icons';

const TYPES = [
  { label: 'Parcels', text: 'Boxes, bags and anything that fits on a bike.', Icon: IconBox, cls: 'c-parcel', color: '#c2410c' },
  { label: 'Documents', text: 'Letters, forms and certificates, handed over in person.', Icon: IconDoc, cls: 'c-documents', color: '#1d4ed8' },
  { label: 'Shopping', text: 'Tell a rider what you need and they shop for you.', Icon: IconBag, cls: 'c-shopping', color: '#15803d' },
  { label: 'Food', text: 'Order from Kitale restaurants, delivered hot.', Icon: IconBowl, cls: 'c-food', color: '#b45309' },
];

const RESTS = [
  { slug: 'cherangany-grill', name: "Cherang'any Grill" },
  { slug: 'kitale-pizza-hub', name: 'Kitale Pizza Hub' },
  { slug: 'lucas-b', name: 'Lucas B' },
  { slug: 'wasikes-fish-spot', name: "Wasike's Fish Spot" },
];

export default function Home() {
  return (
    <>
      <header className="ld-nav">
        <Logo />
        <nav aria-label="Main">
          <a href="#how" className="ld-navlink">How it works</a>
          <Link href="/login" className="ld-navlink">Sign in</Link>
          <Link href="/request" className="btn primary ld-navbtn">Request a delivery</Link>
        </nav>
      </header>

      <section className="ld-hero">
        <div className="ld-hero-in">
          <div className="ld-copy">
            <span className="ld-pill"><IconBolt size={16} color="#fdba74" /> First delivery free until 31 December</span>
            <h1>Send anything across Kitale, tracked live.</h1>
            <p>Request a rider in under a minute, watch them move on the map, and know exactly when your delivery arrives.</p>
            <div className="ld-cta">
              <Link href="/request" className="btn primary big">Request a delivery</Link>
              <Link href="/login" className="btn ghost big">Sign in</Link>
            </div>
            <ul className="ld-trust">
              <li><IconCheck size={16} color="#fdba74" /> See the price first</li>
              <li><IconCheck size={16} color="#fdba74" /> Live rider tracking</li>
              <li><IconCheck size={16} color="#fdba74" /> Pay on delivery</li>
            </ul>
          </div>
          <div className="ld-visual">
            <div className="ld-photo" role="img" aria-label="A MODO rider on a scooter delivering in Kitale" />
            <div className="ld-float ld-f1">
              <span className="ld-dot" />
              <div><b>Rider on the way</b><small>Follow them on the map</small></div>
            </div>
            <div className="ld-float ld-f2">
              <IconPin size={20} color="#c2410c" />
              <div><b>Delivered</b><small>You get a notification</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="ld-sec">
        <div className="ld-head">
          <h2>What can we carry?</h2>
          <p className="muted">One rider, four kinds of errands.</p>
        </div>
        <div className="ld-types">
          {TYPES.map(({ label, text, Icon, cls, color }) => (
            <Link href="/request" key={label} className="ld-type">
              <span className={`ic ${cls}`}><Icon size={28} color={color} /></span>
              <h3>{label}</h3>
              <p className="muted">{text}</p>
              <span className="ld-more">Request <IconArrow size={16} color="#c2410c" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="ld-sec">
        <div className="ld-head">
          <h2>Hungry? Order from Kitale favourites</h2>
          <p className="muted">Pick a restaurant, we collect and deliver.</p>
        </div>
        <div className="ld-rests">
          {RESTS.map((r) => (
            <Link href="/login" key={r.slug} className="ld-rest">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/restaurants/logo-${r.slug}.png`} alt="" width={84} height={84} loading="lazy" />
              <b>{r.name}</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="ld-sec" id="how">
        <div className="ld-head">
          <h2>How it works</h2>
          <p className="muted">From request to doorstep in three steps.</p>
        </div>
        <ol className="ld-steps">
          <li><span className="ld-no">1</span><h3>Request</h3><p className="muted">Pick where to collect and where to deliver. You see the price before you confirm.</p></li>
          <li><span className="ld-no">2</span><h3>A rider is assigned</h3><p className="muted">A nearby MODO rider accepts your delivery and heads to the pickup.</p></li>
          <li><span className="ld-no">3</span><h3>Track it live</h3><p className="muted">Follow your rider on the map and get a phone notification at every step.</p></li>
        </ol>
      </section>

      <section className="ld-sec">
        <div className="ld-feats">
          <div><span className="ld-fi"><IconBolt size={24} color="#c2410c" /></span><h3>Fast</h3><p className="muted">Riders across Kitale, ready when you are.</p></div>
          <div><span className="ld-fi"><IconPin size={24} color="#c2410c" /></span><h3>Tracked</h3><p className="muted">Live location for every active delivery.</p></div>
          <div><span className="ld-fi"><IconShield size={24} color="#c2410c" /></span><h3>Private</h3><p className="muted">Your rider&apos;s location is shared only while your delivery is on.</p></div>
        </div>
      </section>

      <section className="ld-sec">
        <div className="ld-band">
          <div>
            <h2>Own a shop in Kitale?</h2>
            <p>Let MODO handle your deliveries so you can stay behind the counter. Create an account and send your first delivery today.</p>
          </div>
          <Link href="/login" className="btn white big">Get started</Link>
        </div>
      </section>

      <footer className="ld-foot">
        <Logo />
        <p>Delivery for Kitale, Kenya.</p>
        <div>
          <Link href="/request">Request a delivery</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <small>© 2026 MODO Deliveries</small>
      </footer>
    </>
  );
}
