import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

// "Keep me signed in" off = keep the session only until the browser tab closes.
const remember = () => window.localStorage.getItem('modo-remember') !== '0';
const storage = {
  getItem: (k: string) => window.sessionStorage.getItem(k) ?? window.localStorage.getItem(k),
  setItem: (k: string, v: string) => {
    if (remember()) {
      window.localStorage.setItem(k, v);
      window.sessionStorage.removeItem(k);
    } else {
      window.sessionStorage.setItem(k, v);
      window.localStorage.removeItem(k);
    }
  },
  removeItem: (k: string) => {
    window.localStorage.removeItem(k);
    window.sessionStorage.removeItem(k);
  },
};

export function setRemember(on: boolean) {
  window.localStorage.setItem('modo-remember', on ? '1' : '0');
}

// Created on first use in the browser so the build works without keys.
export function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill them in.');
    }
    client = createClient(url, key, { auth: { storage } });
  }
  return client;
}
