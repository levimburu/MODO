'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { KITALE_CENTER } from '@/lib/places';

export interface Pin {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  kind: 'pickup' | 'drop' | 'rider';
}

export interface MapProps {
  pins: Pin[];
  line?: [number, number][];
  onPick?: (lat: number, lng: number) => void;
  height?: number | string;
}

const COLOR = { pickup: '#0B1220', drop: '#F97316', rider: '#16A34A' } as const;

function Clicker({ onPick }: { onPick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Fit({ pins }: { pins: Pin[] }) {
  const map = useMap();
  const key = pins.map((p) => `${p.lat.toFixed(3)},${p.lng.toFixed(3)}`).join('|');
  useEffect(() => {
    if (pins.length > 1) {
      map.fitBounds(pins.map((p) => [p.lat, p.lng] as [number, number]), { padding: [40, 40], maxZoom: 16 });
    } else if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lng], 15);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

export default function MapInner({ pins, line, onPick, height = 360 }: MapProps) {
  return (
    <MapContainer
      center={[KITALE_CENTER.lat, KITALE_CENTER.lng]}
      zoom={14}
      style={{ height, width: '100%', borderRadius: 16 }}
      scrollWheelZoom
      zoomControl={false}
    >
      <ZoomControl position="bottomright" />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {line && line.length > 1 && <Polyline positions={line} pathOptions={{ color: '#F97316', weight: 5, opacity: 0.85 }} />}
      {pins.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={p.kind === 'rider' ? 11 : 9}
          pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: COLOR[p.kind], fillOpacity: 1 }}
        >
          {p.label && <Tooltip direction="top">{p.label}</Tooltip>}
        </CircleMarker>
      ))}
      <Fit pins={pins} />
      <Clicker onPick={onPick} />
    </MapContainer>
  );
}
