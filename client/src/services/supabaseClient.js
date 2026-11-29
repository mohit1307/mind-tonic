import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';

const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : createClient('https://placeholder.supabase.co', 'placeholder-anon-key', {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

/**
 * Test and verify live connection to Supabase
 */
export async function testSupabaseConnection() {
  if (!supabaseUrl || !supabaseKey) {
    return { connected: false, error: 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not configured in environment' };
  }
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error && error.status !== 400 && error.status !== 401) {
      console.warn('Supabase status check warning:', error.message);
      return { connected: false, error: error.message };
    }
    return { connected: true, url: supabaseUrl };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

export default supabase;
