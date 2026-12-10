// Original flat illustrations for sample dishes. Real photos replace them via menu_items.image_url.
const S = '#0B1220';

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="50" cy="88" rx="32" ry="4.5" fill="#0B1220" opacity=".1" />
      {children}
    </svg>
  );
}

const Burger = () => (
  <Wrap>
    <path d="M18 46 c0 -22 64 -22 64 0 z" fill="#FDBA74" stroke={S} strokeWidth="2.5" />
    <circle cx="36" cy="36" r="1.6" fill="#fff" /><circle cx="50" cy="31" r="1.6" fill="#fff" /><circle cx="64" cy="36" r="1.6" fill="#fff" />
    <path d="M16 50 q8 -7 17 0 q8 -7 17 0 q8 -7 17 0 q8 -7 17 0 v3 h-68 z" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
    <path d="M18 53 h64 l-6 7 l-8 -5 l-8 5 l-8 -5 l-8 5 l-8 -5 l-8 5 z" fill="#FACC15" stroke={S} strokeWidth="2" />
    <rect x="18" y="58" width="64" height="11" rx="5.5" fill="#92400E" stroke={S} strokeWidth="2.5" />
    <path d="M18 71 h64 c0 9 -6 13 -14 13 h-36 c-8 0 -14 -4 -14 -13 z" fill="#F97316" stroke={S} strokeWidth="2.5" />
  </Wrap>
);

const Chicken = () => (
  <Wrap>
    <path d="M52 84 L48 56 H88 L84 84 Z" fill="#DC2626" stroke={S} strokeWidth="2.5" />
    <g stroke={S} strokeWidth="1.5" fill="#FDE047">
      <rect x="54" y="38" width="6" height="26" rx="2" transform="rotate(-8 57 51)" />
      <rect x="62" y="34" width="6" height="30" rx="2" transform="rotate(4 65 49)" />
      <rect x="70" y="38" width="6" height="26" rx="2" transform="rotate(12 73 51)" />
      <rect x="77" y="42" width="6" height="22" rx="2" transform="rotate(18 80 53)" />
    </g>
    <path d="M52 84 L48 56 H88 L84 84 Z" fill="#DC2626" stroke={S} strokeWidth="2.5" opacity=".95" />
    <path d="M22 44 c-8 -2 -10 -12 -3 -14 c4 -1 6 2 7 4 c6 -3 14 -2 19 3 c9 9 6 26 -8 30 c-12 3 -22 -6 -19 -17 z" fill="#B45309" stroke={S} strokeWidth="2.5" transform="rotate(-18 36 50)" />
    <path d="M26 52 c4 -6 10 -8 16 -6" fill="none" stroke="#FCD34D" strokeWidth="3" />
    <circle cx="20" cy="31" r="4" fill="#fff" stroke={S} strokeWidth="2" /><circle cx="14" cy="34" r="3.5" fill="#fff" stroke={S} strokeWidth="2" />
  </Wrap>
);

const Pilau = () => (
  <Wrap>
    <path d="M12 56 h76 c0 18 -14 28 -38 28 s-38 -10 -38 -28 z" fill="#fff" stroke={S} strokeWidth="2.5" />
    <path d="M18 56 c2 -22 62 -22 64 0 z" fill="#F59E0B" stroke={S} strokeWidth="2.5" />
    <g fill="#FDE68A"><circle cx="34" cy="48" r="2" /><circle cx="46" cy="42" r="2" /><circle cx="58" cy="46" r="2" /><circle cx="68" cy="50" r="2" /><circle cx="52" cy="52" r="2" /></g>
    <g fill="#92400E" stroke={S} strokeWidth="2"><rect x="36" y="38" width="12" height="9" rx="3" /><rect x="54" y="36" width="12" height="9" rx="3" transform="rotate(10 60 40)" /></g>
    <g fill="#EF4444" stroke={S} strokeWidth="1.5"><circle cx="70" cy="58" r="3.5" /><circle cx="28" cy="60" r="3.5" /></g>
    <path d="M42 66 q8 5 16 0" fill="none" stroke="#4ADE80" strokeWidth="3" />
  </Wrap>
);

const Chapati = () => (
  <Wrap>
    <ellipse cx="42" cy="72" rx="32" ry="10" fill="#FCD34D" stroke={S} strokeWidth="2.5" />
    <ellipse cx="42" cy="64" rx="32" ry="10" fill="#FDE68A" stroke={S} strokeWidth="2.5" />
    <ellipse cx="42" cy="56" rx="32" ry="10" fill="#FEF3C7" stroke={S} strokeWidth="2.5" />
    <g fill="#F59E0B" opacity=".6"><circle cx="30" cy="55" r="2" /><circle cx="48" cy="57" r="2" /><circle cx="58" cy="54" r="2" /></g>
    <path d="M60 52 h30 c0 14 -6 22 -15 22 s-15 -8 -15 -22 z" fill="#fff" stroke={S} strokeWidth="2.5" />
    <path d="M62 52 c2 -8 24 -8 26 0 z" fill="#B45309" stroke={S} strokeWidth="2.5" />
    <g fill="#92400E"><circle cx="68" cy="50" r="2" /><circle cx="76" cy="47" r="2" /><circle cx="83" cy="50" r="2" /></g>
  </Wrap>
);

const Soda = () => (
  <Wrap>
    <path d="M42 20 h16 v10 c0 6 8 10 8 20 v32 c0 3 -3 5 -6 5 h-20 c-3 0 -6 -2 -6 -5 v-32 c0 -10 8 -14 8 -20 z" fill="#B91C1C" stroke={S} strokeWidth="2.5" />
    <rect x="40" y="14" width="20" height="8" rx="3" fill="#0B1220" />
    <rect x="34" y="52" width="32" height="20" fill="#fff" stroke={S} strokeWidth="2" />
    <path d="M40 66 q5 -10 10 -2 q5 -10 10 0" fill="none" stroke="#B91C1C" strokeWidth="3" />
  </Wrap>
);

const Juice = () => (
  <Wrap>
    <path d="M62 14 L54 52" stroke="#F97316" strokeWidth="5" />
    <path d="M26 34 h48 l-6 48 c-.4 3 -3 5 -6 5 h-24 c-3 0 -5.6 -2 -6 -5 z" fill="#FFF7ED" stroke={S} strokeWidth="2.5" />
    <path d="M29 52 h42 l-3.500 30 c-.4 3 -3 5 -6 5 h-23 c-3 0 -5.600 -2 -6 -5 z" fill="#FB923C" stroke={S} strokeWidth="2.5" />
    <circle cx="74" cy="34" r="9" fill="#FACC15" stroke={S} strokeWidth="2.5" />
    <path d="M74 25 v18 M65 34 h18" stroke={S} strokeWidth="1.5" />
  </Wrap>
);

const Tea = () => (
  <Wrap>
    <path d="M20 40 h50 v22 c0 14 -10 22 -25 22 s-25 -8 -25 -22 z" fill="#fff" stroke={S} strokeWidth="2.5" />
    <path d="M70 46 h8 c8 0 8 16 0 16 h-8" fill="none" stroke={S} strokeWidth="2.5" />
    <path d="M20 40 h50 v6 h-50 z" fill="#B45309" stroke={S} strokeWidth="2.5" />
    <path d="M35 30 c-3 -4 3 -6 0 -10 M48 30 c-3 -4 3 -6 0 -10 M60 30 c-3 -4 3 -6 0 -10" fill="none" stroke="#F97316" strokeWidth="2.5" />
  </Wrap>
);

// Picks an illustration from the dish name until a real photo is uploaded.
export default function FoodArt({ name }: { name: string }) {
  const n = name.toLowerCase();
  if (/(chicken|wing|drum|grill|nyama)/.test(n)) return <Chicken />;
  if (/(pilau|rice|biryani|beef|stew)/.test(n) && !/burger/.test(n)) return <Pilau />;
  if (/(chapati|beans|ugali|mandazi|githeri)/.test(n)) return <Chapati />;
  if (/(soda|cola|fanta|sprite|water|drink)/.test(n)) return <Soda />;
  if (/(juice|smoothie|mango|passion)/.test(n)) return <Juice />;
  if (/(tea|coffee|chai|latte)/.test(n)) return <Tea />;
  return <Burger />;
}
