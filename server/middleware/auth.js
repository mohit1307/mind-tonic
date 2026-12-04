const { supabase, supabaseAdmin, createUserSupabaseClient } = require('../config/supabase');
const { runWithRequestContext } = require('../db/requestContext');
const ApiError = require('../utils/apiError');

/**
 * Strict Supabase JWT Authentication & Role-Based Access Control middleware.
 * - Verifies Bearer token directly against Supabase Auth (zero fake/bypass tokens).
 * - Resolves role strictly from protected `public.user_roles` table (never user_metadata).
 * - Binds a JWT-scoped Supabase client to request context so PostgreSQL RLS is enforced.
 */
const auth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authentication required. No Bearer token provided.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw ApiError.unauthorized('Authentication required. Token is empty.');
    }

    // Verify cryptographic session with Supabase Auth
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      throw ApiError.unauthorized('Invalid or expired authentication session. Please sign in again.');
    }

    const authUser = data.user;
    const userSupabase = createUserSupabaseClient(token);
    const readerClient = supabaseAdmin || userSupabase;

    // Fetch protected role from user_roles (never trust user-editable metadata)
    let role = 'student';
    const { data: roleRow, error: roleError } = await readerClient
      .from('user_roles')
      .select('role')
      .eq('user_id', authUser.id)
      .maybeSingle();

    if (!roleError && roleRow?.role) {
      role = roleRow.role;
    }

    // Fetch profile status and non-privileged identity fields
    const { data: profileRow, error: profileError } = await readerClient
      .from('profiles')
      .select('full_name, avatar_url, college_name, semester, status')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!profileError && profileRow?.status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended. Please contact an administrator.');
    }

    // Respect maintenance mode for non-admin accounts
    if (role !== 'admin') {
      const { data: settingsRow } = await readerClient
        .from('system_settings')
        .select('maintenance_mode')
        .eq('id', 'global_settings')
        .maybeSingle();

      if (settingsRow?.maintenance_mode === true) {
        throw new ApiError(
          503,
          'Platform is currently in maintenance mode. Please try again later.',
          'MAINTENANCE_MODE'
        );
      }
    }

    req.accessToken = token;
    req.supabase = userSupabase;
    req.user = {
      id: authUser.id,
      email: authUser.email,
      name:
        profileRow?.full_name ||
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email?.split('@')[0] ||
        'Student',
      avatar: profileRow?.avatar_url || null,
      college: profileRow?.college_name || '',
      semester: profileRow?.semester || 1,
      status: profileRow?.status || 'active',
      role,
    };

    return runWithRequestContext(
      { userId: authUser.id, role, accessToken: token, supabase: userSupabase },
      () => next()
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    return next(ApiError.unauthorized(error.message || 'Authentication required'));
  }
};

/**
 * Role-Based Access Control middleware for strict Administrator access.
 */
const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(ApiError.forbidden('Access denied. Administrator privileges required.'));
  }
  return next();
};

auth.authenticate = auth;
auth.auth = auth;
auth.requireAdmin = requireAdmin;

module.exports = auth;
