'use client';

import dynamic from 'next/dynamic';
import type { MapProps } from '@/components/MapInner';

// Leaflet needs the browser, so it is loaded on the client only.
const MapInner = dynamic(() => import('@/components/MapInner'), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});

export default function Map(props: MapProps) {
  return <MapInner {...props} />;
}
