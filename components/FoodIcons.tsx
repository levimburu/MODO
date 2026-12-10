// Original category illustrations for the Food page.
export type FoodIconKey = 'fast' | 'chicken' | 'fish';

export default function FoodIcon({ k }: { k: FoodIconKey }) {
  const s = { strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (k === 'fast') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" {...s}>
        <path d="M10 30 a22 18 0 0 1 44 0 z" fill="#F4A340" stroke="#7A3E0B" strokeWidth="2.500" />
        <circle cx="24" cy="21" r="1.600" fill="#FFE3A8" /><circle cx="33" cy="17" r="1.600" fill="#FFE3A8" /><circle cx="42" cy="22" r="1.600" fill="#FFE3A8" />
        <path d="M8 34 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0" fill="none" stroke="#3E9B3E" strokeWidth="4" />
        <rect x="9" y="38" width="46" height="7" rx="3.500" fill="#7A3E0B" stroke="#4E2606" strokeWidth="2" />
        <path d="M10 48 h44 a0 0 0 0 1 0 0 q0 9 -9 9 h-26 q-9 0 -9 -9 z" fill="#F4A340" stroke="#7A3E0B" strokeWidth="2.500" />
      </svg>
    );
  }
  if (k === 'chicken') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" {...s}>
        <path d="M40 10 c10 -2 16 8 11 16 c-3 5 -9 5 -12 9 l-10 13 c-3 4 -9 5 -13 2 s-5 -9 -1 -13 l13 -10 c4 -3 4 -9 9 -12 z" fill="#D9822B" stroke="#7A3E0B" strokeWidth="2.500" />
        <path d="M42 16 c5 0 8 4 6 8" fill="none" stroke="#F8C36A" strokeWidth="3" />
        <path d="M14 46 l-5 5 a4 4 0 1 0 5 5 l4 -6 M20 52 l-5 5 a4 4 0 1 0 6 -2" fill="#F6EEDC" stroke="#7A3E0B" strokeWidth="2.500" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" {...s}>
      <path d="M8 32 c8 -14 26 -18 38 -8 l10 -8 v32 l-10 -8 c-12 10 -30 6 -38 -8 z" fill="#5AA9E6" stroke="#1D4F7A" strokeWidth="2.500" />
      <path d="M22 32 c4 -6 10 -8 16 -6 c-2 4 -2 8 0 12 c-6 2 -12 0 -16 -6 z" fill="#CFE8FA" stroke="#1D4F7A" strokeWidth="2" />
      <circle cx="17" cy="29" r="2.200" fill="#0B1220" />
    </svg>
  );
}
