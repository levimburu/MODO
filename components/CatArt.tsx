import type { ItemType } from '@/lib/types';

// MODO's own flat category illustrations (original artwork).
const S = '#0B1220';

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      {children}
    </svg>
  );
}

export const CAT_ART: Record<ItemType, () => React.JSX.Element> = {
  parcel: () => (
    <Wrap>
      <ellipse cx="50" cy="86" rx="28" ry="5" fill="#0B1220" opacity=".1" />
      <path d="M50 22 L80 36 L50 50 L20 36 Z" fill="#FDBA74" stroke={S} strokeWidth="2.5" />
      <path d="M20 36 L50 50 L50 84 L20 70 Z" fill="#F97316" stroke={S} strokeWidth="2.5" />
      <path d="M80 36 L50 50 L50 84 L80 70 Z" fill="#EA580C" stroke={S} strokeWidth="2.5" />
      <path d="M35 29 L65 43 L65 52 L35 38 Z" fill="#fff" stroke={S} strokeWidth="2" opacity=".95" />
      <path d="M50 50 V84" stroke={S} strokeWidth="2.5" />
      <path d="M16 20 l4 4 M84 18 l-4 4 M50 10 v5" stroke="#F97316" strokeWidth="3" />
    </Wrap>
  ),
  documents: () => (
    <Wrap>
      <ellipse cx="50" cy="86" rx="26" ry="4.5" fill="#0B1220" opacity=".1" />
      <g transform="rotate(-10 40 50)"><rect x="24" y="20" width="40" height="52" rx="5" fill="#BFDBFE" stroke={S} strokeWidth="2.5" /></g>
      <rect x="34" y="16" width="42" height="56" rx="5" fill="#fff" stroke={S} strokeWidth="2.5" />
      <path d="M62 16 v14 h14" fill="#93C5FD" stroke={S} strokeWidth="2.5" />
      <path d="M42 42 h26 M42 52 h26 M42 62 h16" stroke="#1D4ED8" strokeWidth="3" />
      <circle cx="72" cy="70" r="11" fill="#F97316" stroke={S} strokeWidth="2.5" />
      <path d="M67 70 l4 4 l7 -8" fill="none" stroke="#fff" strokeWidth="3" />
    </Wrap>
  ),
  shopping: () => (
    <Wrap>
      <ellipse cx="50" cy="86" rx="28" ry="4.5" fill="#0B1220" opacity=".1" />
      <path d="M30 38 h40 l5 44 h-50 z" fill="#2DD4BF" stroke={S} strokeWidth="2.5" />
      <path d="M30 38 h40 l1.5 13 h-43 z" fill="#14B8A6" stroke={S} strokeWidth="2.5" />
      <path d="M39 38 c0 -16 22 -16 22 0" fill="none" stroke={S} strokeWidth="3" />
      <circle cx="39" cy="38" r="2.5" fill={S} /><circle cx="61" cy="38" r="2.5" fill={S} />
      <path d="M44 62 q6 8 12 0" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M78 22 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" fill="#FDBA74" />
    </Wrap>
  ),
  food: () => (
    <Wrap>
      <ellipse cx="50" cy="86" rx="30" ry="4.5" fill="#0B1220" opacity=".1" />
      <path d="M20 46 c0 -20 60 -20 60 0 z" fill="#FDBA74" stroke={S} strokeWidth="2.5" />
      <circle cx="38" cy="36" r="1.6" fill="#fff" /><circle cx="50" cy="31" r="1.6" fill="#fff" /><circle cx="62" cy="36" r="1.6" fill="#fff" />
      <path d="M18 50 q8 -7 16 0 q8 -7 16 0 q8 -7 16 0 q8 -7 16 0 v3 h-64 z" fill="#4ADE80" stroke={S} strokeWidth="2.5" />
      <rect x="20" y="55" width="60" height="10" rx="5" fill="#92400E" stroke={S} strokeWidth="2.5" />
      <path d="M20 68 h60 c0 10 -6 14 -14 14 h-32 c-8 0 -14 -4 -14 -14 z" fill="#F97316" stroke={S} strokeWidth="2.5" />
      <path d="M44 16 c-3 -4 3 -6 0 -10 M56 16 c-3 -4 3 -6 0 -10" fill="none" stroke="#F97316" strokeWidth="2.5" />
    </Wrap>
  ),
  other: () => (
    <Wrap>
      <ellipse cx="50" cy="86" rx="26" ry="4.5" fill="#0B1220" opacity=".1" />
      <rect x="22" y="42" width="56" height="40" rx="5" fill="#FB7185" stroke={S} strokeWidth="2.5" />
      <rect x="18" y="32" width="64" height="14" rx="5" fill="#FDA4AF" stroke={S} strokeWidth="2.5" />
      <path d="M50 32 v50" stroke="#fff" strokeWidth="7" /><path d="M50 32 v50" stroke={S} strokeWidth="2" opacity=".35" />
      <path d="M50 32 c-6 -16 -22 -14 -18 -6 c3 5 14 4 18 6 c4 -2 15 -1 18 -6 c4 -8 -12 -10 -18 6 z" fill="#fff" stroke={S} strokeWidth="2.5" />
    </Wrap>
  ),
};
