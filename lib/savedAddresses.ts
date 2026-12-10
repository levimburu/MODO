'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Place } from '@/lib/places';
import type { AddressKind, AddressValue } from '@/components/AddressFields';

export interface SavedAddress {
  id: string;
  label: string;
  place_label: string;
  lat: number;
  lng: number;
  kind: AddressKind | null;
  building: string | null;
  floor: string | null;
  unit: string | null;
  directions: string | null;
}

export const toPlace = (a: SavedAddress): Place => ({ label: a.place_label, lat: a.lat, lng: a.lng });
export const toAddressValue = (a: SavedAddress): AddressValue => ({
  kind: a.kind,
  building: a.building ?? '',
  floor: a.floor ?? '',
  unit: a.unit ?? '',
  directions: a.directions ?? '',
});

export function useSavedAddresses(userId: string | undefined) {
  const [list, setList] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase().from('saved_addresses').select('*').order('created_at', { ascending: true });
    setList((data as SavedAddress[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { reload(); }, [reload]);

  async function save(label: string, place: Place, addr: AddressValue, id?: string): Promise<string | null> {
    const row = {
      label: label.trim(),
      place_label: place.label,
      lat: place.lat,
      lng: place.lng,
      kind: addr.kind,
      building: addr.building.trim() || null,
      floor: addr.floor.trim() || null,
      unit: addr.unit.trim() || null,
      directions: addr.directions.trim() || null,
    };
    if (!row.label) return 'Give this address a name';
    const q = id ? supabase().from('saved_addresses').update(row).eq('id', id) : supabase().from('saved_addresses').insert(row);
    const { error } = await q;
    if (error) {
      if (error.code === '23505') return `You already have an address called “${row.label}”`;
      return error.message;
    }
    await reload();
    return null;
  }

  async function remove(id: string) {
    await supabase().from('saved_addresses').delete().eq('id', id);
    await reload();
  }

  return { list, loading, save, remove, reload };
}
