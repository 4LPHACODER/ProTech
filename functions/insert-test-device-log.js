/**
 * Development helper: Insert a test device log entry
 * Deploy as a serverless function or run locally with Supabase CLI
 * 
 * Usage:
 * POST /functions/v1/insert-test-device-log
 * Headers: { "Authorization": "Bearer <SERVICE_KEY>" }
 * Body: { "user_id": "<UUID>" }
 */

const { createClient } = require('@supabase/supabase-js');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!SUPABASE_URL || !SERVICE_KEY) {
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  try {
    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ error: 'Missing user_id' });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase
      .from('device_logs')
      .insert([
        {
          user_id,
          locker_status: 'open',
          open_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Insert error:', error);
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      success: true,
      data,
      message: 'Test device log inserted',
    });
  } catch (err) {
    console.error('Exception:', err);
    return res.status(500).json({ error: err.message || 'Internal error' });
  }
};