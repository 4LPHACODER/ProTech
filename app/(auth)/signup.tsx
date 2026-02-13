import AuthForm from '@/components/AuthForm';
import Button from '@/components/Button';
import { CREATE_PROFILE_URL, IS_SUPABASE_CONFIGURED } from '@/config';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const RATE_LIMIT_COOLDOWN_SECONDS = 60;

export default function SignupScreen() {
  const router = useRouter();
  const isSubmitting = useRef(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState<number>(0);

  useEffect(() => {
    let t: number | undefined;
    if (cooldownUntil) {
      const tick = () => {
        const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
        setCooldownSecondsLeft(left);
        if (left <= 0) {
          setCooldownUntil(null);
          setCooldownSecondsLeft(0);
        }
      };
      tick();
      t = setInterval(tick, 1000) as unknown as number;
    }
    return () => { if (t) clearInterval(t); };
  }, [cooldownUntil]);

  const startCooldown = (seconds: number) => {
    setCooldownUntil(Date.now() + seconds * 1000);
    setCooldownSecondsLeft(seconds);
  };

  const createProfileServerSide = async (payload: { id: string; email?: string; username?: string }) => {
    const url = CREATE_PROFILE_URL;
    if (!url) {
      console.warn('[signup] CREATE_PROFILE_URL not set; skipping server-side profile creation.');
      return { ok: false, skipped: true };
    }
    try {
      console.log('[signup] POST to create-profile-edge', url, payload);
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const text = await resp.text();
      let json;
      try { json = text ? JSON.parse(text) : null; } catch { json = text; }
      console.log('[signup] create-profile-edge status', resp.status, json);
      return { ok: resp.ok, status: resp.status, data: json };
    } catch (err) {
      console.warn('[signup] createProfileServerSide failed', err);
      return { ok: false, error: err };
    }
  };

  const handleSignup = async () => {
    if (isSubmitting.current) return;

    // Basic client-side validation to avoid noisy requests
    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!IS_SUPABASE_CONFIGURED) {
      setError('Supabase API key missing or invalid. Check environment configuration.');
      return;
    }

    setError(null);
    setLoading(true);
    isSubmitting.current = true;

    try {
      console.log('[signup] supabase.auth.signUp', { email });
      const { data, error: signError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: email.split('@')[0] } },
      });

      console.log('[signup] signUp result', { data, signError });

      if (signError) {
        // serialize and log full error for debugging
        const errDetail = {
          message: signError.message,
          status: (signError as any)?.status,
          details: (signError as any)?.details,
          hint: (signError as any)?.hint,
        };
        console.warn('[signup] signUp error', errDetail);

        const lower = (errDetail.message || '').toLowerCase();
        // Special handling for rate limiting -> give user an explicit cooldown window
        if (errDetail.status === 429 || lower.includes('rate') || lower.includes('too many')) {
          const backoff = 5 * 60; // 5min - adjust if needed
          startCooldown(backoff);
          setError(`Too many attempts. Try again in ${Math.ceil(backoff / 60)} minute(s).`);
          return;
        }

        setError(errDetail.message ?? 'Signup failed');
        return;
      }

      const createdUser = (data as any)?.user;
      const session = (data as any)?.session ?? (await supabase.auth.getSession()).data?.session;
      console.log('[signup] user/session', createdUser?.id, !!session);

      if (createdUser?.id) {
        const payload = { id: createdUser.id, email: createdUser.email, username: createdUser.user_metadata?.username ?? email.split('@')[0] };

        if (session) {
          // authenticated — try client-side upsert (RLS will allow if id == auth.uid())
          try {
            console.log('[signup] attempting client-side upsert profile', payload);
            const { data: insertData, error: insertError } = await supabase
              .from('profiles')
              .upsert([payload], { onConflict: ['id'], returning: 'representation' })
              .select()
              .single();
            if (insertError) {
              console.warn('[signup] client upsert failed', insertError);
            } else {
              console.log('[signup] profile upserted (client)', insertData);
            }
          } catch (e) {
            console.warn('[signup] client upsert exception', e);
          }
        } else {
          // not authenticated — try server-side create (service role)
          const res = await createProfileServerSide(payload);
          if (!res.ok && !res.skipped) {
            console.warn('[signup] server-side profile creation failed', res);
          }
        }
      }

      router.replace('/');
    } catch (e: any) {
      console.warn('[signup] unexpected error', e);
      setError(e?.message ?? 'Unexpected error');
    } finally {
      isSubmitting.current = false;
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AuthForm email={email} setEmail={setEmail} password={password} setPassword={setPassword} />
      <Button title={loading ? 'Signing up…' : cooldownSecondsLeft > 0 ? `Try again in ${cooldownSecondsLeft}s` : 'Sign Up'} onPress={handleSignup} disabled={loading || cooldownSecondsLeft > 0} />
      <Pressable onPress={() => router.push('/login')} style={styles.textButton}>
        <Text style={styles.linkText}>Already have an account? Login</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, transform: [{ translateY: -60 }] },
  error: { color: 'red', marginBottom: 12 },
  textButton: { marginTop: 12, alignSelf: 'center' },
  linkText: { color: '#1e88e5' },
});