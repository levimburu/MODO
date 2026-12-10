'use client';

export interface AddressValue {
  building: string;
  floor: string;
  unit: string;
  directions: string;
}

export const EMPTY_ADDRESS: AddressValue = { building: '', floor: '', unit: '', directions: '' };

// One line such as "Jubilee Plaza · Floor 3 · Door 12", used on summary rows.
export function addressSummary(a: { building?: string | null; floor?: string | null; unit?: string | null }): string {
  return [a.building?.trim(), a.floor?.trim() && `Floor ${a.floor.trim()}`, a.unit?.trim() && `Door ${a.unit.trim()}`].filter(Boolean).join(' · ');
}

// Doorstep details so the rider can find the exact door, in a building or in town.
export default function AddressFields({ value, onChange, idPrefix = 'ad' }: { value: AddressValue; onChange: (v: AddressValue) => void; idPrefix?: string }) {
  const set = (k: keyof AddressValue) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="co-panel">
      <label htmlFor={`${idPrefix}-b`}>Building, estate or house name</label>
      <input id={`${idPrefix}-b`} value={value.building} onChange={set('building')} maxLength={100} placeholder="e.g. Jubilee Plaza, Sunrise Apartments" autoComplete="off" />
      <div className="co-two">
        <div>
          <label htmlFor={`${idPrefix}-f`}>Floor</label>
          <input id={`${idPrefix}-f`} value={value.floor} onChange={set('floor')} maxLength={20} placeholder="e.g. 3" autoComplete="off" />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-u`}>Door or apartment no.</label>
          <input id={`${idPrefix}-u`} value={value.unit} onChange={set('unit')} maxLength={30} placeholder="e.g. B12" autoComplete="off" />
        </div>
      </div>
      <label htmlFor={`${idPrefix}-d`}>Landmark or directions (optional)</label>
      <input id={`${idPrefix}-d`} value={value.directions} onChange={set('directions')} maxLength={200} placeholder="e.g. Opposite the bank, blue gate" autoComplete="off" />
      <p className="co-hint">The rider brings it to this door. In town, add the shop or office name and floor.</p>
    </div>
  );
}
