// Common Kitale pickup and drop-off points so customers can start with one tap.
// Coordinates are approximate. Check them on the map and correct them before launch.
export interface Place {
  label: string;
  lat: number;
  lng: number;
}

export const KITALE_CENTER = { lat: 1.0157, lng: 35.0062 };

export const PLACES: Place[] = [
  { label: 'Kitale Town centre', lat: 1.0157, lng: 35.0062 },
  { label: 'Milimani', lat: 1.0239, lng: 35.0021 },
  { label: 'Kitale Market', lat: 1.0133, lng: 35.0089 },
  { label: 'Kitale Bus Park', lat: 1.0171, lng: 35.0121 },
  { label: 'Kitale National Polytechnic', lat: 1.0066, lng: 35.0179 },
  { label: 'Kitale Museum', lat: 1.0214, lng: 35.0049 },
  { label: 'Kitale Showground', lat: 1.0235, lng: 35.0125 },
  { label: 'Ninaami Estate', lat: 1.0302, lng: 34.9954 },
];

// Places in Kitale where people collect parcels and packages. Offered on the parcel request
// screen under "Parcel pickup points".
// TODO: the coordinates below are placeholders (town centre). Replace each with the exact pin:
// in Google Maps press and hold on the spot, then copy the two numbers shown.
export const PICKUP_POINTS: Place[] = [
  { label: 'North Rift Shuttle office', ...KITALE_CENTER },
  { label: 'Kangaroo Shuttle office', ...KITALE_CENTER },
  { label: 'Speedaf Kitale - Vision Gate', ...KITALE_CENTER },
  { label: 'Jumia - Vision Gate', ...KITALE_CENTER },
  { label: 'Jumia - Yes Plaza', ...KITALE_CENTER },
  { label: 'Kilimall - 100 Business Center (formerly Club 100)', ...KITALE_CENTER },
];

export const ALL_PLACES: Place[] = [...PLACES, ...PICKUP_POINTS];
