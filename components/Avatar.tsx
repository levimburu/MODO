// A restaurant's mark until it has a real logo: its initials on a colour picked from its name.
const COLORS = ['#F97316', '#0F766E', '#7C3AED', '#E11D48', '#2563EB', '#CA8A04'];

export function colorFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return COLORS[h % COLORS.length];
}

export default function RestAvatar({ name, size = 64 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span className="rest-av" style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.36 }} aria-hidden="true">
      {initials}
    </span>
  );
}
