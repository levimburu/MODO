'use client';

import Link from 'next/link';
import { useProfile } from '@/lib/useProfile';
import Shell from '@/components/Shell';
import { RIBack } from '@/components/RowIcons';
import PageSkeleton from '@/components/Skeleton';

const FAQ: { q: string; a: string }[] = [
  { q: 'Who are the riders?', a: 'MODO riders are people from around Kitale who deliver on motorbikes. You can see your rider on the map and call them from the tracking screen.' },
  { q: 'How do I place an order?', a: 'Pick a category on Home, such as Parcel or Documents, set where to collect and where to deliver, then tap Request delivery. For food, open Discover, choose a restaurant and add items to your cart.' },
  { q: 'How much does delivery cost?', a: 'The price depends on the distance and is shown before you order. Right now it starts from KES 150.' },
  { q: 'Where does MODO deliver?', a: 'In Kitale town and the areas around it. If a place is far from town, we warn you before you order.' },
  { q: 'Can I collect my food myself?', a: 'Yes. On a restaurant page, switch from Delivery to Pickup. There is no delivery fee, and you collect the order at the restaurant.' },
  { q: 'Can I send something to someone else?', a: 'Yes. On the request screen, open "Sending to someone else?" and add their name, phone number and location so the rider can find them.' },
  { q: 'How do I pay?', a: 'Choose M-Pesa or cash for each order at checkout.' },
  { q: 'Something went wrong with my order. What do I do?', a: 'Open the order from Orders and call your rider, or contact MODO Deliveries. You can cancel an order yourself while it is still waiting for a rider.' },
];

export default function Faq() {
  const { profile, error } = useProfile();
  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!profile) return <PageSkeleton />;
  return (
    <Shell profile={profile} bare notabs>
      <div className="pf-page">
        <header className="pf-bar">
          <Link href="/account" className="pf-back" aria-label="Back"><RIBack /></Link>
          <h1>FAQ</h1>
        </header>
        <p className="pf-sub">Help &amp; support</p>
        <div className="pf-faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Shell>
  );
}
