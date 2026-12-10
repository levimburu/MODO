// MODO's own courier illustration: a rider on a scooter with a parcel on the rack.
export default function Scooter({ width = 176 }: { width?: number }) {
  return (
    <svg width={width} height={(width * 150) / 176} viewBox="0 0 176 150" aria-hidden="true">
      <path d="M0 134 H176" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="10 8" />
      <path d="M2 78 H22 M0 92 H16 M6 106 H20" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
      <rect x="26" y="88" width="56" height="5" rx="2.5" fill="#CBD5E1" />
      <rect x="28" y="50" width="48" height="38" rx="6" fill="#0B1220" />
      <rect x="28" y="50" width="48" height="11" rx="5" fill="#1E293B" />
      <rect x="48" y="50" width="8" height="38" fill="#F97316" />
      <path d="M44 124 C44 104 50 98 64 98 H112 C120 98 124 104 126 114 L130 124 Z" fill="#FFFFFF" />
      <rect x="56" y="80" width="46" height="18" rx="9" fill="#1E293B" />
      <path d="M134 122 L120 62" stroke="#0B1220" strokeWidth="7" strokeLinecap="round" />
      <path d="M112 58 H130" stroke="#0B1220" strokeWidth="7" strokeLinecap="round" />
      <path d="M120 84 Q132 96 140 108" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="44" cy="120" r="17" fill="#0B1220" /><circle cx="44" cy="120" r="7" fill="#E2E8F0" />
      <circle cx="136" cy="120" r="17" fill="#0B1220" /><circle cx="136" cy="120" r="7" fill="#E2E8F0" />
      <path d="M72 82 L98 112 L102 126" stroke="#334155" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M98 126 H112" stroke="#0B1220" strokeWidth="8" strokeLinecap="round" />
      <path d="M72 84 L90 50" stroke="#0B1220" strokeWidth="22" strokeLinecap="round" />
      <path d="M82 66 L90 56" stroke="#F97316" strokeWidth="5" strokeLinecap="round" />
      <path d="M88 54 L116 60" stroke="#0B1220" strokeWidth="8" strokeLinecap="round" />
      <circle cx="118" cy="60" r="5" fill="#8D5524" />
      <circle cx="92" cy="30" r="12" fill="#8D5524" />
      <path d="M79 30 a13 13 0 0 1 26 0 v3 h-26 z" fill="#FFFFFF" />
      <path d="M92 31 h14 v7 a7 7 0 0 1 -14 0 z" fill="#0B1220" opacity="0.85" />
    </svg>
  );
}
