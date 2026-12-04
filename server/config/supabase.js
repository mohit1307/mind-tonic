const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

const supabaseUrl = env.SUPABASE_URL;
const supabaseKey = env.SUPABASE_KEY;
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

function createBaseClient(key) {
  return createClient(supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

const unconfiguredStub = {
  from: () => ({
    select: () => ({
      maybeSingle: async () => ({
        data: null,
        error: { message: 'Supabase credentials not configured' },
      }),
    }),
  }),
  auth: {
    getSession: async () => ({
      data: null,
      error: { message: 'Supabase credentials not configured' },
    }),
    getUser: async () => ({
      data: { user: null },
      error: { message: 'Supabase credentials not configured' },
    }),
  },
};

const supabase = supabaseUrl && supabaseKey ? createBaseClient(supabaseKey) : unconfiguredStub;

// Optional server-only admin client (ONLY when SUPABASE_SERVICE_ROLE_KEY is configured)
const supabaseAdmin =
  supabaseUrl && serviceRoleKey ? createBaseClient(serviceRoleKey) : null;

/**
 * Create a per-request Supabase client scoped to the verified user's JWT
 * so PostgreSQL Row Level Security (RLS) policies enforce ownership and RBAC.
 */
function createUserSupabaseClient(accessToken) {
  if (!supabaseUrl || !supabaseKey || !accessToken) {
    return supabase;
  }

  return createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Test connectivity to Supabase project
 */
async function testSupabaseConnection() {
  if (!supabaseUrl || !supabaseKey) {
    return {
      connected: false,
      error: 'SUPABASE_URL or SUPABASE_KEY not configured in environment',
    };
  }
  try {
    const { error } = await supabase.auth.getSession();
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
  supabaseAdmin,
  createUserSupabaseClient,
  testSupabaseConnection,
};
