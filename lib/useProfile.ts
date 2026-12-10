'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { homeFor, Profile, Role } from '@/lib/types';

// Loads the signed-in user's profile. Sends visitors to /login when signed out,
// and to their own home when their role is not allowed on the page.
export function useProfile(allowed?: Role[]) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: sessionData } = await supabase().auth.getSession();
        const user = sessionData.session?.user;
        if (!user) {
          router.replace('/login');
          return;
        }
        const { data, error: err } = await supabase()
          .from('profiles')
          .select('id, full_name, phone, role, is_online')
          .eq('id', user.id)
          .single();
        if (cancelled) return;
        if (err || !data) {
          setError(err?.message ?? 'Profile not found');
          return;
        }
        const p = data as Profile;
        if (allowed && !allowed.includes(p.role)) {
          router.replace(homeFor(p.role));
          return;
        }
        setProfile(p);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Something went wrong');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { profile, error };
}
