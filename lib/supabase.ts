// Polyfill MUST be first for RN + supabase
import { IS_SUPABASE_CONFIGURED, maskKey, SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

if (!IS_SUPABASE_CONFIGURED) {
  // eslint-disable-next-line no-console
  console.warn('[supabase] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Client will not function.');
} else {
  // eslint-disable-next-line no-console
  console.log('[supabase] configured: URL=%s ANON len=%d ANON head=%s', SUPABASE_URL, SUPABASE_ANON_KEY.length, maskKey(SUPABASE_ANON_KEY, 6, 6));
}

export const supabase = createClient(SUPABASE_URL ?? '', SUPABASE_ANON_KEY ?? '', {
  auth: { persistSession: false },
});

export const isSupabaseConfigured = IS_SUPABASE_CONFIGURED;