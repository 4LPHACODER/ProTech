// Serverless example (Vercel/Netlify-compatible) — MUST run on server (do NOT expose service role on client)
// Deploy this as a serverless function and call it from the client when needed.
// Configure SUPABASE_SERVICE_ROLE_KEY in your server environment (not client .env).

/* example using Node fetch */
const fetch = require('node-fetch');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { id, email, username } = body;
    if (!id) return res.status(400).json({ error: 'missing id' });

    const SUPABASE_URL = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
    const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!SUPABASE_URL || !SERVICE_KEY) return res.status(500).json({ error: 'server misconfiguration' });

    const resp = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${SERVICE_KEY}`,
        apikey: SERVICE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify([{ id, email, username }]),
    });

    const json = await resp.json();
    if (!resp.ok) return res.status(resp.status).json({ error: json });
    return res.status(200).json({ data: json });
  } catch (err) {
    return res.status(500).json({ error: (err && err.message) || 'internal' });
  }
};