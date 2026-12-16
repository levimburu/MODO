// Kenyan mobile numbers: 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX, 2547XXXXXXXX -> 07XXXXXXXX
export function normalizeKenyanPhone(raw: string): string | null {
  const d = raw.replace(/[\s\-()]/g, '');
  const m = d.match(/^(?:\+?254|0)([71]\d{8})$/);
  return m ? `0${m[1]}` : null;
}
