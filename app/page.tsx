import Link from 'next/link';
import { Logo } from '@/components/Shell';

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
          <h1>Send anything across Kitale, tracked live.</h1>
          <p>Request a rider in under a minute, watch them on the map, and know exactly when your delivery arrives.</p>
          <div className="row" style={{ marginTop: 24 }}>
            <Link href="/request" className="btn primary">
              Request a delivery
            </Link>
            <Link href="/login" className="btn" style={{ background: 'transparent', color: '#fff', borderColor: '#475569' }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
