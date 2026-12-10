import { KITALE_CENTER, Place } from '@/lib/places';

// Supermarkets in Kitale where a MODO rider can shop for a customer.
// TODO: coordinates are placeholders (town centre). Replace each with the store's exact pin:
// in Google Maps press and hold on the store, then copy the two numbers shown.
export interface Store {
  slug: string;
  name: string;
  place: Place;
}

export const STORES: Store[] = [
  { slug: 'quickmart', name: 'Quickmart', place: { label: 'Quickmart Kitale', ...KITALE_CENTER } },
  { slug: 'transmart', name: 'Transmart', place: { label: 'Transmart Kitale', ...KITALE_CENTER } },
  { slug: 'khetias', name: 'Khetias', place: { label: 'Khetias Kitale', ...KITALE_CENTER } },
];

export const storeBySlug = (slug: string | null) => STORES.find((s) => s.slug === slug) ?? null;
