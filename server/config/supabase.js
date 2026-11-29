const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

const supabaseUrl = env.SUPABASE_URL;
const supabaseKey = env.SUPABASE_KEY;

const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : {
      from: () => ({
        select: () => ({ maybeSingle: async () => ({ data: null, error: { message: 'Supabase credentials not configured' } }) }),
      }),
      auth: {
        getSession: async () => ({ data: null, error: { message: 'Supabase credentials not configured' } }),
      },
    };

/**
 * Test connectivity to Supabase project
 */
async function testSupabaseConnection() {
  if (!supabaseUrl || !supabaseKey) {
    return { connected: false, error: 'SUPABASE_URL or SUPABASE_KEY not configured in environment' };
  }
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error && error.status !== 400 && error.status !== 401) {
      return { connected: false, error: error.message };
    }
    return { connected: true, url: supabaseUrl };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

module.exports = {
  supabase,
  testSupabaseConnection,
};
