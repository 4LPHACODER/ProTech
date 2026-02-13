// @ts-nocheck
import Constants from 'expo-constants';

function getExtras(): Record<string, any> | undefined {
  return (Constants as any)?.expoConfig?.extra ?? (Constants as any)?.manifest?.extra;
}

export function envAny(...keys: string[]): string {
  for (const k of keys) {
    const v = (process.env as any)[k] ?? getExtras()?.[k];
    if (v !== undefined && v !== null && String(v) !== '') return String(v);
  }
  return '';
}

export const CREATE_PROFILE_URL = envAny('EXPO_PUBLIC_CREATE_PROFILE_URL', 'CREATE_PROFILE_URL');
export const SUPABASE_URL = envAny('EXPO_PUBLIC_SUPABASE_URL', 'SUPABASE_URL');
export const SUPABASE_ANON_KEY = envAny('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_ANON_KEY');

export const IS_SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.length > 50);

export function maskKey(value: string, left = 8, right = 8): string {
  if (!value) return '';
  if (value.length <= left + right) return value;
  return `${value.slice(0, left)}...${value.slice(-right)}`;
}

if (typeof __DEV__ !== 'undefined' && __DEV__) {
  // eslint-disable-next-line no-console
  console.warn('[config] SUPABASE_URL=%s ANON len=%d ANON head=%s', SUPABASE_URL || '<missing>', SUPABASE_ANON_KEY?.length ?? 0, SUPABASE_ANON_KEY?.slice(0, 10));
}
