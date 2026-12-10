import Link from 'next/link';
import { Logo } from '@/components/Shell';
import Scooter from '@/components/Scooter';
import { IconBolt, IconBox, IconDoc, IconBag, IconBowl, IconPin, IconShield } from '@/components/Icons';

const TYPES = [
  { label: 'Parcels', Icon: IconBox, cls: 'c-parcel', color: '#c2410c' },
  { label: 'Documents', Icon: IconDoc, cls: 'c-documents', color: '#1d4ed8' },
  { label: 'Shopping', Icon: IconBag, cls: 'c-shopping', color: '#15803d' },
  { label: 'Food', Icon: IconBowl, cls: 'c-food', color: '#b45309' },
];

export default function Home() {
  return (
    <>
      <header className="topbar">
        <Logo />
        <nav className="topnav" aria-label="Main">
          <Link href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div>
            <h1>Send anything across Kitale, tracked live.</h1>
            <p>Request a rider in under a minute, watch them move on the map, and know exactly when your delivery arrives.</p>
            <div className="row" style={{ marginTop: 24 }}>
              <Link href="/request" className="btn primary big">Request a delivery</Link>
              <Link href="/login" className="btn ghost big">Sign in</Link>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,#fb923c,#ea580c)', borderRadius: 32, padding: '28px 24px 14px', boxShadow: '0 20px 40px rgba(249,115,22,0.35)' }}>
            <Scooter width={280} />
          </div>
        </div>
      </section>

      <section className="section">
        <h2>What can we carry?</h2>
        <div className="row" style={{ gap: 20 }}>
          {TYPES.map(({ label, Icon, cls, color }) => (
            <div key={label} className="tile" style={{ flex: '0 0 auto' }}>
              <span className={`ic ${cls}`}><Icon size={28} color={color} /></span>
              {label}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="steps3">
          <div className="stepcard"><div className="no">1</div><h3>Request</h3><p className="muted">Pick where to collect and where to deliver. You see the price before you confirm.</p></div>
          <div className="stepcard"><div className="no">2</div><h3>A rider is assigned</h3><p className="muted">A nearby MODO rider accepts your delivery and heads to the pickup.</p></div>
          <div className="stepcard"><div className="no">3</div><h3>Track it live</h3><p className="muted">Follow your rider on the map until your delivery arrives.</p></div>
        </div>
      </section>

      <section className="section">
        <div className="steps3">
          <div className="stepcard"><IconBolt size={28} color="#c2410c" /><h3 style={{ marginTop: 10 }}>Fast</h3><p className="muted">Riders across Kitale, ready when you are.</p></div>
          <div className="stepcard"><IconPin size={28} color="#c2410c" /><h3 style={{ marginTop: 10 }}>Tracked</h3><p className="muted">Live location for every active delivery.</p></div>
          <div className="stepcard"><IconShield size={28} color="#c2410c" /><h3 style={{ marginTop: 10 }}>Private</h3><p className="muted">Your rider&apos;s location is shared only while your delivery is on.</p></div>
        </div>
        <div className="cta">
          <h2>Own a shop in Kitale?</h2>
          <p style={{ maxWidth: 520, color: '#ffedd5' }}>Let MODO handle your deliveries so you can stay behind the counter. Create an account and send your first delivery today.</p>
          <Link href="/login" className="btn white big">Get started</Link>
        </div>
      </section>

      <footer className="footer">MODO Deliveries · Kitale</footer>
    </>
  );
}
