import type { GroceryArtKey } from '@/lib/groceryCatalog';

// Original flat illustrations for the sample supermarket catalogue.
const S = '#0B1220';

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="50" cy="90" rx="30" ry="3.500" fill="#0B1220" opacity=".1" />
      {children}
    </svg>
  );
}

const ART: Record<GroceryArtKey, () => React.ReactElement> = {
  dairy: () => (
    <Wrap>
      <path d="M26 40 L38 22 H62 L74 40 V86 H26 Z" fill="#fff" stroke={S} strokeWidth="2.500" />
      <path d="M26 40 H74" stroke={S} strokeWidth="2.500" />
      <rect x="34" y="52" width="32" height="20" rx="4" fill="#60A5FA" stroke={S} strokeWidth="2" />
      <path d="M44 62 q6 -8 12 0" fill="none" stroke="#fff" strokeWidth="2.500" />
    </Wrap>
  ),
  pantry: () => (
    <Wrap>
      <path d="M24 34 H60 V86 H24 Z" fill="#FDE68A" stroke={S} strokeWidth="2.500" />
      <rect x="22" y="28" width="40" height="8" rx="3" fill="#F59E0B" stroke={S} strokeWidth="2.500" />
      <rect x="30" y="48" width="24" height="16" rx="3" fill="#fff" stroke={S} strokeWidth="2" />
      <path d="M68 46 h14 v40 h-14 z" fill="#DC2626" stroke={S} strokeWidth="2.500" />
      <rect x="68" y="40" width="14" height="6" rx="2" fill="#fff" stroke={S} strokeWidth="2" />
    </Wrap>
  ),
  produce: () => (
    <Wrap>
      <circle cx="40" cy="62" r="22" fill="#EF4444" stroke={S} strokeWidth="2.500" />
      <path d="M40 40 q-2 -10 8 -12 M40 40 q-8 -6 -14 -2" fill="none" stroke="#16A34A" strokeWidth="3" />
      <path d="M58 54 q22 -6 26 14 q-18 16 -28 -4 z" fill="#FACC15" stroke={S} strokeWidth="2.500" />
    </Wrap>
  ),
  bakery: () => (
    <Wrap>
      <path d="M16 64 q0 -26 34 -26 q34 0 34 26 q0 12 -10 12 h-48 q-10 0 -10 -12 z" fill="#FDBA74" stroke={S} strokeWidth="2.500" />
      <path d="M34 46 l4 12 M50 42 l2 14 M66 46 l-2 12" stroke={S} strokeWidth="2.500" fill="none" />
    </Wrap>
  ),
  drinks: () => (
    <Wrap>
      <path d="M40 18 h12 v10 l6 10 v46 h-24 v-46 l6 -10 z" fill="#BAE6FD" stroke={S} strokeWidth="2.500" />
      <rect x="38" y="12" width="16" height="7" rx="2" fill="#0EA5E9" stroke={S} strokeWidth="2" />
      <rect x="35" y="52" width="22" height="16" rx="3" fill="#fff" stroke={S} strokeWidth="2" />
      <path d="M66 50 h18 v34 h-18 z" fill="#F97316" stroke={S} strokeWidth="2.500" />
      <rect x="66" y="46" width="18" height="5" rx="2" fill="#E5E7EB" stroke={S} strokeWidth="2" />
    </Wrap>
  ),
  meat: () => (
    <Wrap>
      <path d="M16 56 q4 -26 36 -24 q32 2 32 22 q0 24 -34 24 q-34 0 -34 -22 z" fill="#FB7185" stroke={S} strokeWidth="2.500" />
      <path d="M32 54 q10 -10 22 -2 M38 68 q10 -8 20 0" fill="none" stroke="#fff" strokeWidth="3" />
    </Wrap>
  ),
  snacks: () => (
    <Wrap>
      <path d="M26 26 h48 l-4 60 h-40 z" fill="#FCD34D" stroke={S} strokeWidth="2.500" />
      <path d="M26 26 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" fill="none" stroke={S} strokeWidth="2.500" />
      <circle cx="50" cy="56" r="12" fill="#EF4444" stroke={S} strokeWidth="2.500" />
      <path d="M44 56 h12" stroke="#fff" strokeWidth="3" />
    </Wrap>
  ),
  breakfast: () => (
    <Wrap>
      <rect x="26" y="40" width="30" height="44" rx="6" fill="#A855F7" stroke={S} strokeWidth="2.500" />
      <rect x="24" y="30" width="34" height="12" rx="4" fill="#fff" stroke={S} strokeWidth="2.500" />
      <rect x="31" y="54" width="20" height="14" rx="3" fill="#fff" stroke={S} strokeWidth="2" />
      <path d="M62 70 h24 q0 14 -12 14 q-12 0 -12 -14 z" fill="#FDE68A" stroke={S} strokeWidth="2.500" />
    </Wrap>
  ),
  home: () => (
    <Wrap>
      <path d="M38 36 h20 v50 h-20 z" fill="#34D399" stroke={S} strokeWidth="2.500" />
      <path d="M44 36 v-10 h14 l8 -6" fill="none" stroke={S} strokeWidth="3" />
      <rect x="42" y="52" width="12" height="18" rx="3" fill="#fff" stroke={S} strokeWidth="2" />
      <circle cx="74" cy="72" r="12" fill="#FDE047" stroke={S} strokeWidth="2.500" />
    </Wrap>
  ),
  care: () => (
    <Wrap>
      <path d="M36 34 h22 v52 h-22 z" fill="#F9A8D4" stroke={S} strokeWidth="2.500" />
      <rect x="40" y="24" width="14" height="10" rx="2" fill="#fff" stroke={S} strokeWidth="2.500" />
      <rect x="40" y="50" width="14" height="16" rx="3" fill="#fff" stroke={S} strokeWidth="2" />
      <rect x="66" y="58" width="20" height="26" rx="5" fill="#93C5FD" stroke={S} strokeWidth="2.500" />
    </Wrap>
  ),
  baby: () => (
    <Wrap>
      <path d="M20 50 q30 -22 60 0 l-8 28 q-22 10 -44 0 z" fill="#BFDBFE" stroke={S} strokeWidth="2.500" />
      <circle cx="50" cy="62" r="7" fill="#fff" stroke={S} strokeWidth="2" />
    </Wrap>
  ),
};

export default function GroceryArt({ k }: { k: GroceryArtKey }) {
  const A = ART[k];
  return <A />;
}
