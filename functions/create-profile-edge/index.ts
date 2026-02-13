// @ts-nocheck
import { createClient } from '@supabase/supabase-js';
import { serve } from 'std/server';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || Deno.env.get('EXPO_PUBLIC_SUPABASE_URL') || '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const jsonHeaders = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  serve(() => new Response(JSON.stringify({ error: 'Server misconfigured: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' }), { status: 500, headers: jsonHeaders }));
} else {
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

  serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: jsonHeaders });
    if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: jsonHeaders });

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: jsonHeaders });
    }

    const { id, email, username } = body || {};
    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing required field: id' }), { status: 400, headers: jsonHeaders });
    }

    try {
      const { data, error } = await admin
        .from('profiles')
        .upsert([{ id, email: email ?? null, username: username ?? null }], { onConflict: ['id'], returning: 'representation' })
        .select()
        .limit(1)
        .maybeSingle();

      if (error) return new Response(JSON.stringify({ error: error.message || error }), { status: 500, headers: jsonHeaders });
      return new Response(JSON.stringify({ data }), { status: 200, headers: jsonHeaders });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err?.message ?? 'internal error' }), { status: 500, headers: jsonHeaders });
    }
  });
}