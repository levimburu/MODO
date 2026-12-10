import type React from 'react';
import { KITALE_CENTER, Place } from '@/lib/places';

// Supermarkets in Kitale where a MODO rider can shop for a customer.
// TODO: coordinates are placeholders (town centre). Replace each with the store's exact pin:
// in Google Maps press and hold on the store, then copy the two numbers shown.
export interface Store {
  slug: string;
  name: string;
  place: Place;
  // Brand colours for the store's pages (deep, light). Only Quickmart's is known so far.
  color?: [string, string];
  // Logo file in /public/stores. Drop the file in and it shows; until then a monogram is used.
  logo?: string;
  // Banner image for the store card in the Shopping list.
  banner?: string;
  bannerFit?: 'cover' | 'contain';
}

export const STORES: Store[] = [
  { slug: 'quickmart', name: 'Quickmart', place: { label: 'Quickmart Kitale', ...KITALE_CENTER }, color: ['#B00010', '#B00010'], logo: '/stores/quickmart.png', banner: '/stores/quickmart-banner.jpg' },
  { slug: 'transmart', name: 'Transmart', place: { label: 'Transmart Kitale', ...KITALE_CENTER }, color: ['#3E4DA0', '#3E4DA0'], logo: '/stores/transmart.png', banner: '/stores/transmart.png', bannerFit: 'contain' },
  { slug: 'khetias', name: 'Khetias', place: { label: 'Khetias Kitale', ...KITALE_CENTER }, color: ['#C0141F', '#C0141F'], logo: '/stores/khetias.png', banner: '/stores/khetias-banner.png', bannerFit: 'contain' },
];

export const storeBySlug = (slug: string | null) => STORES.find((s) => s.slug === slug) ?? null;

// Placeholder estimate until real delivery times are known.
export const STORE_TIME = '30-45 min';
export const STORE_FEE_FROM = 150;
export const STORE_TAGLINE = 'A rider shops for you';

export const brandStyle = (c?: [string, string]) =>
  c ? ({ '--gs-c': c[0], '--gs-c2': c[1] } as React.CSSProperties) : undefined;
