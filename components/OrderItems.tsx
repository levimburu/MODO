'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { OrderItem } from '@/lib/types';

// The food lines of a restaurant order. Renders nothing for ordinary deliveries.
export default function OrderItems({ orderId, itemsTotal }: { orderId: number; itemsTotal?: number | null }) {
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    let off = false;
    supabase()
      .from('order_items')
      .select('*')
      .eq('order_id', orderId)
      .then(({ data }) => {
        if (!off && data) setItems(data as OrderItem[]);
      });
    return () => {
      off = true;
    };
  }, [orderId]);

  if (!items.length) return null;
  return (
    <div className="oi">
      {items.map((i) => (
        <div key={i.id} className="oi-row">
          <span>{i.qty} × {i.name}</span>
          <b>KES {i.qty * i.unit_price_kes}</b>
        </div>
      ))}
      {typeof itemsTotal === 'number' && (
        <div className="oi-row oi-total"><span>Food total</span><b>KES {itemsTotal}</b></div>
      )}
    </div>
  );
}
