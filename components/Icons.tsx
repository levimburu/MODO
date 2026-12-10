import type { ItemType } from '@/lib/types';

interface P {
  size?: number;
  color?: string;
}

function Svg({ size = 24, color = 'currentColor', children }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const IconHome = (p: P) => (
  <Svg {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></Svg>
);
export const IconPlus = (p: P) => (
  <Svg {...p} ><path d="M12 5v14M5 12h14" /></Svg>
);
export const IconUser = (p: P) => (
  <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></Svg>
);
export const IconOrders = (p: P) => (
  <Svg {...p}><path d="M8 8h10l1 12H7z" /><path d="M10.500 8V6.500a2.500 2.500 0 0 1 5 0V8M4 10l2-1v10" /></Svg>
);
export const IconBox = (p: P) => (
  <Svg {...p}><path d="M4 8l8-4 8 4v8l-8 4-8-4z" /><path d="M4 8l8 4 8-4M12 12v8" /></Svg>
);
export const IconDoc = (p: P) => (
  <Svg {...p}><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></Svg>
);
export const IconBag = (p: P) => (
  <Svg {...p}><path d="M5 8h14l-1.5 12h-11z" /><path d="M9 8a3 3 0 0 1 6 0" /></Svg>
);
export const IconBowl = (p: P) => (
  <Svg {...p}><path d="M4 13h16a8 8 0 0 1-16 0z" /><path d="M8 9c0-2 2-2 2-4M13 9c0-2 2-2 2-4" /></Svg>
);
export const IconDots = (p: P) => (
  <svg width={p.size ?? 24} height={p.size ?? 24} viewBox="0 0 24 24" fill={p.color ?? 'currentColor'} aria-hidden="true">
    <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
  </svg>
);
export const IconArrow = (p: P) => (
  <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
);
export const IconPhone = (p: P) => (
  <Svg {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Svg>
);
export const IconCheck = (p: P) => (
  <Svg {...p}><path d="M5 12l5 5 9-10" /></Svg>
);
export const IconBack = (p: P) => (
  <Svg {...p}><path d="M15 5l-7 7 7 7" /></Svg>
);
export const IconPin = (p: P) => (
  <Svg {...p}><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></Svg>
);
export const IconSearch = (p: P) => (
  <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>
);
export const IconBolt = (p: P) => (
  <Svg {...p}><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></Svg>
);
export const IconShield = (p: P) => (
  <Svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></Svg>
);

export const ITEM_ICON: Record<ItemType, (p: P) => React.JSX.Element> = {
  parcel: IconBox,
  documents: IconDoc,
  shopping: IconBag,
  food: IconBowl,
  other: IconDots,
};

export const ITEM_COLOR: Record<ItemType, string> = {
  parcel: '#c2410c',
  documents: '#1d4ed8',
  shopping: '#15803d',
  food: '#b45309',
  other: '#475569',
};
