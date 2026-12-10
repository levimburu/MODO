'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// December offer: a customer's first delivery has no delivery fee. The database applies it
// (function set_order_fee); this only decides what to show. Riders are still paid the full fee.
export const PROMO_END = new Date('2027-01-01T00:00:00+03:00');
export const PROMO_TITLE = 'Your first delivery is free';
export const PROMO_TEXT = 'Free delivery on your first order, all December. It applies automatically.';

export function useFirstFree(userId?: string): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!userId || Date.now() >= PROMO_END.getTime()) return;
    supabase()
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('fulfilment', 'delivery')
      .neq('status', 'cancelled')
      .then(({ count, error }) => setOk(!error && count === 0));
  }, [userId]);
  return ok;
}
