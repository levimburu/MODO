'use client';

import { useCallback, useEffect, useState } from 'react';

// The cart lives on the phone until the order is placed. One cart per restaurant.
const KEY = 'modo-cart';
type Store = Record<string, Record<string, number>>;

function read(): Store {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Store;
  } catch {
    return {};
  }
}

export function useCart(slug: string) {
  const [lines, setLines] = useState<Record<string, number>>({});

  useEffect(() => {
    setLines(read()[slug] ?? {});
  }, [slug]);

  const save = useCallback(
    (next: Record<string, number>) => {
      setLines(next);
      try {
        const all = read();
        if (Object.keys(next).length) all[slug] = next;
        else delete all[slug];
        window.localStorage.setItem(KEY, JSON.stringify(all));
      } catch {
        /* storage blocked: the cart still works until the page closes */
      }
    },
    [slug],
  );

  const setQty = useCallback(
    (id: number, qty: number) => {
      const next = { ...lines };
      if (qty <= 0) delete next[String(id)];
      else next[String(id)] = Math.min(qty, 50);
      save(next);
    },
    [lines, save],
  );

  const clear = useCallback(() => save({}), [save]);
  const qtyOf = (id: number) => lines[String(id)] ?? 0;
  const count = Object.values(lines).reduce((a, b) => a + b, 0);

  return { lines, qtyOf, setQty, clear, count };
}
