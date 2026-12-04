const { supabase, supabaseAdmin, createUserSupabaseClient } = require('../config/supabase');
const { supabaseDb } = require('../db/supabaseDb');
const env = require('../config/env');
const ApiError = require('../utils/apiError');

function mapAuthError(error) {
  const msg = error?.message || 'Authentication failed';
  const lower = msg.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return ApiError.unauthorized('Incorrect email or password. Please check your credentials or use password recovery.');
  }
  if (lower.includes('email not confirmed')) {
    return new ApiError(
      403,
      'Your email address is not yet confirmed. Please check your inbox for the verification link or resend the confirmation email.',
      'EMAIL_NOT_CONFIRMED'
    );
  }
  if (lower.includes('rate limit')) {
    return new ApiError(
      429,
      'Too many verification emails requested. Please wait a few minutes before trying again.',
      'RATE_LIMIT_EXCEEDED'
    );
  }
  if (lower.includes('already registered')) {
    return ApiError.conflict('An account with this email address already exists.');
  }
  return ApiError.badRequest(msg);
}

class AuthService {
  /**
   * Register a new student account via Supabase Auth
   */
  async register({ name, email, password, redirectTo }) {
    const reader = supabaseAdmin || supabase;

    // Respect administrator registration setting
    const { data: settings } = await reader
      .from('system_settings')
      .select('registration_open')
      .eq('id', 'global_settings')
      .maybeSingle();

    if (settings && settings.registration_open === false) {
      throw ApiError.forbidden('New registrations are currently disabled by the platform administrator.');
    }

    const emailRedirectTo = redirectTo || `${env.CLIENT_URL.split(',')[0].trim()}/login`;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo,
        data: {
          name: name.trim(),
          full_name: name.trim(),
        },
      },
    });

    if (error) {
      throw mapAuthError(error);
    }

    const authUser = data.user;
    const requiresEmailConfirmation = !data.session;

    let profileUser = {
      id: authUser?.id,
      name: name.trim(),
      email: authUser?.email || email.trim().toLowerCase(),
      role: 'student',
      emailConfirmationPending: requiresEmailConfirmation,
    };

    if (data.session?.access_token && authUser) {
      profileUser = await this.getProfile(authUser.id, {
        email: authUser.email,
        name: name.trim(),
        role: 'student',
        accessToken: data.session.access_token,
      });
    }

    return {
      user: profileUser,
      requiresEmailConfirmation,
      tokens: data.session
        ? {
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
          }
        : null,
      session: data.session || null,
      message: requiresEmailConfirmation
        ? 'Account created. Please check your email to confirm your address before signing in.'
        : 'Registration successful.',
    };
  }

  /**
   * Authenticate with real Supabase Auth email & password
   */
  async login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data?.session || !data?.user) {
      throw mapAuthError(error || { message: 'Invalid login credentials' });
    }

    const authUser = data.user;
    const userClient = createUserSupabaseClient(data.session.access_token);
    const reader = supabaseAdmin || userClient;

    // Fetch real role from protected user_roles table
    const { data: roleRow } = await reader
      .from('user_roles')
      .select('role')
      .eq('user_id', authUser.id)
      .maybeSingle();

    const role = roleRow?.role || 'student';

    // Check account status
    const { data: profileRow } = await reader
      .from('profiles')
      .select('full_name, avatar_url, college_name, semester, status')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileRow?.status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended. Please contact an administrator.');
    }

    // Update last_active_at and record login event cleanly (never store tokens/passwords)
    try {
      await reader
        .from('profiles')
        .update({ last_active_at: new Date().toISOString() })
        .eq('id', authUser.id);

      await reader.from('activity_logs').insert({
        user_id: authUser.id,
        event_type: 'user_login',
        title: role === 'admin' ? 'Admin signed in' : 'User signed in',
        description: `${profileRow?.full_name || authUser.email} signed in (${role})`,
        icon_type: 'user',
        metadata: { role },
      });
    } catch (_logErr) {
      // Non-fatal if logging fails due to uninitialized schema
    }

    const fullUser = await this.getProfile(authUser.id, {
      email: authUser.email,
      name: profileRow?.full_name || authUser.user_metadata?.full_name || authUser.email.split('@')[0],
      role,
      accessToken: data.session.access_token,
    });

    return {
      user: fullUser,
      tokens: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      },
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
      },
    };
  }

  /**
   * Real Demo Account authentication backed by Supabase Auth & user_roles.
   * Uses designated server-configured demo credentials without exposing secrets to the client.
   */
  async demoLogin(targetRole) {
    const isAdminDemo = targetRole === 'admin';
    const email = isAdminDemo ? env.DEMO_ADMIN_EMAIL : env.DEMO_STUDENT_EMAIL;
    const password = isAdminDemo ? env.DEMO_ADMIN_PASSWORD : env.DEMO_STUDENT_PASSWORD;

    if (!email || !password) {
      throw new ApiError(
        503,
        `Demo ${targetRole} login is not configured. Provision a verified ${targetRole} account in Supabase Auth and configure DEMO_${targetRole.toUpperCase()}_EMAIL and DEMO_${targetRole.toUpperCase()}_PASSWORD on the server.`,
        'DEMO_NOT_CONFIGURED'
      );
    }

    const result = await this.login({ email, password });

    if (isAdminDemo && result.user.role !== 'admin') {
      throw ApiError.forbidden(
        'The configured demo admin account does not hold the admin role in public.user_roles.'
      );
    }

    return result;
  }

  /**
   * Resend verification email via Supabase Auth
   */
  async resendConfirmation({ email, redirectTo }) {
    const emailRedirectTo = redirectTo || `${env.CLIENT_URL.split(',')[0].trim()}/login`;
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo },
    });

    if (error) {
      throw mapAuthError(error);
    }

    return { message: 'Verification email sent. Please check your inbox and spam folder.' };
  }

  /**
   * Send password recovery email via Supabase Auth
   */
  async forgotPassword({ email, redirectTo }) {
    const resetRedirect = redirectTo || `${env.CLIENT_URL.split(',')[0].trim()}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: resetRedirect,
    });

    if (error) {
      throw mapAuthError(error);
    }

    return { message: 'If an account matches that email, a password reset link has been sent.' };
  }

  /**
   * Refresh session via Supabase Auth
   */
  async refreshToken(refreshToken) {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw ApiError.unauthorized('Invalid or expired refresh token. Please sign in again.');
    }

    return {
      tokens: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      },
      session: data.session,
    };
  }

  /**
   * Logout / revoke session
   */
  async logout(_userId, accessToken = null) {
    try {
      if (accessToken) {
        const client = createUserSupabaseClient(accessToken);
        await client.auth.signOut();
      }
    } catch (_err) {
      // Ignore network errors on signOut
    }
    return true;
  }

  /**
   * Get authenticated user profile, role (from user_roles), and preferences
   */
  async getProfile(userId, userMeta = {}) {
    const client =
      userMeta.accessToken
        ? createUserSupabaseClient(userMeta.accessToken)
        : supabaseAdmin || supabaseDb.client;

    const [profileRes, roleRes, prefsRes] = await Promise.all([
      client.from('profiles').select('*').eq('id', userId).maybeSingle(),
      client.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
      client.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    const profile = profileRes?.data;
    const roleRow = roleRes?.data;
    const prefs = prefsRes?.data;

    const role = roleRow?.role || userMeta.role || 'student';
    const email = profile?.email || userMeta.email || '';
    const fullName = profile?.full_name || userMeta.name || email.split('@')[0] || 'Student';

    return {
      id: userId,
      name: fullName,
      email,
      role,
      status: profile?.status || 'active',
      avatar: profile?.avatar_url || userMeta.avatar || null,
      college: profile?.college_name || '',
      semester: profile?.semester || 1,
      createdAt: profile?.created_at || null,
      preferences: {
        workingHoursStart: prefs?.working_hours_start || '09:00',
        workingHoursEnd: prefs?.working_hours_end || '18:00',
        sleepStart: prefs?.sleep_start || '23:00',
        sleepEnd: prefs?.sleep_end || '07:00',
        breakDuration: prefs?.break_duration ?? 15,
        timezone: prefs?.timezone || 'Asia/Kolkata',
        theme: prefs?.theme || 'light',
        notificationsEnabled: prefs?.notifications_enabled ?? true,
        workingHours: {
          start: prefs?.working_hours_start || '09:00',
          end: prefs?.working_hours_end || '18:00',
        },
        sleepHours: {
          start: prefs?.sleep_start || '23:00',
          end: prefs?.sleep_end || '07:00',
        },
      },
    };
  }

  /**
   * Update permitted profile fields & routine preferences (never role or status)
   */
  async updateProfile(userId, updateData, userMeta = {}) {
    const profileUpdates = {};
    if (updateData.name !== undefined) profileUpdates.full_name = updateData.name.trim();
    if (updateData.avatar !== undefined) profileUpdates.avatar_url = updateData.avatar;
    if (updateData.college !== undefined) profileUpdates.college_name = updateData.college;
    if (updateData.semester !== undefined) profileUpdates.semester = Number(updateData.semester);

    if (Object.keys(profileUpdates).length > 0) {
      await supabaseDb.update('profiles', { id: userId }, profileUpdates);
    }

    if (updateData.preferences) {
      const p = updateData.preferences;
      const prefUpdates = { user_id: userId };
      if (p.workingHoursStart !== undefined) prefUpdates.working_hours_start = p.workingHoursStart;
      if (p.workingHoursEnd !== undefined) prefUpdates.working_hours_end = p.workingHoursEnd;
      if (p.sleepStart !== undefined) prefUpdates.sleep_start = p.sleepStart;
      if (p.sleepEnd !== undefined) prefUpdates.sleep_end = p.sleepEnd;
      if (p.breakDuration !== undefined) prefUpdates.break_duration = Number(p.breakDuration);
      if (p.timezone !== undefined) prefUpdates.timezone = p.timezone;
      if (p.theme !== undefined) prefUpdates.theme = p.theme;
      if (p.notificationsEnabled !== undefined) prefUpdates.notifications_enabled = Boolean(p.notificationsEnabled);

      await supabaseDb.upsert('user_preferences', prefUpdates, 'user_id');
    }

    return this.getProfile(userId, userMeta);
  }

  /**
   * Verify current password and update password cleanly using user's email
   */
  async changePassword(userId, email, currentPassword, newPassword) {
    if (!email) {
      throw ApiError.badRequest('User email unavailable for password verification.');
    }

    // Re-authenticate with current password before changing
    const { data: verifyData, error: verifyErr } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (verifyErr || !verifyData?.session) {
      throw ApiError.unauthorized('Current password is incorrect.');
    }

    if (supabaseAdmin) {
      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });
      if (updateErr) {
        throw ApiError.badRequest(updateErr.message);
      }
    } else {
      const userClient = createUserSupabaseClient(verifyData.session.access_token);
      await userClient.auth.setSession({
        access_token: verifyData.session.access_token,
        refresh_token: verifyData.session.refresh_token,
      });
      const { error: updateErr } = await userClient.auth.updateUser({
        password: newPassword,
      });
      if (updateErr) {
        throw ApiError.badRequest(updateErr.message);
      }
    }

    return { message: 'Password updated successfully.' };
  }
}

module.exports = new AuthService();
