/* eslint-disable @next/next/no-img-element */
// A restaurant's logo tile. Shows the real logo when logo_url is set; otherwise a
// placeholder tile in the same shape: a coloured monogram and the name.
const COLORS = ['#F97316', '#0F766E', '#7C3AED', '#E11D48', '#2563EB', '#CA8A04'];

export function colorFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return COLORS[h % COLORS.length];
}

import { useState } from 'react';

export default function RestAvatar({ name, size = 64, logoUrl }: { name: string; size?: number; logoUrl?: string | null }) {
  const [bad, setBad] = useState(false);
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const c = colorFor(name);
  return (
    <span className="rest-logo" style={{ width: size, height: size, borderRadius: size * 0.24 }} role="img" aria-label={`${name} logo`}>
      {logoUrl && !bad ? (
        <img src={logoUrl} alt="" onError={() => setBad(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: size * 0.24 }} />
      ) : (
        <>
          <span className="rl-mark" style={{ width: size * 0.5, height: size * 0.5, background: c, fontSize: size * 0.2 }}>{initials}</span>
          <span className="rl-name" style={{ fontSize: Math.max(8, size * 0.135), color: c }}>{name.length > 12 ? name.slice(0, 11) + '.' : name}</span>
        </>
      )}
    </span>
  );
}
