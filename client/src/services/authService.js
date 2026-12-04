import api from './api';
import { supabase } from './supabaseClient';

function formatSupabaseAuthError(error) {
  const msg = error?.message || 'Authentication failed';
  const lower = msg.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    const err = new Error('Incorrect email or password. Please verify your credentials or reset your password.');
    err.code = 'INVALID_CREDENTIALS';
    return err;
  }
  if (lower.includes('email not confirmed')) {
    const err = new Error('Email not yet confirmed. Please verify your email inbox or click Resend below.');
    err.code = 'EMAIL_NOT_CONFIRMED';
    return err;
  }
  if (lower.includes('rate limit')) {
    const err = new Error('Rate limit reached for verification emails. Please wait a few minutes and try again.');
    err.code = 'RATE_LIMIT_EXCEEDED';
    return err;
  }
  if (lower.includes('already registered')) {
    const err = new Error('An account with this email already exists. Please sign in instead.');
    err.code = 'EMAIL_EXISTS';
    return err;
  }
  return new Error(msg);
}

export const authService = {
  /**
   * Register a new student using Supabase Auth
   */
  async register({ name, email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          name: cleanName,
          full_name: cleanName,
        },
      },
    });

    if (error) {
      throw formatSupabaseAuthError(error);
    }

    const requiresEmailConfirmation = !data.session;

    if (data.session?.access_token) {
      localStorage.setItem('accessToken', data.session.access_token);
      localStorage.setItem('refreshToken', data.session.refresh_token || '');
      try {
        const user = await this.getMe();
        return { user, session: data.session, requiresEmailConfirmation: false };
      } catch (_e) {
        return {
          user: {
            id: data.user?.id,
            name: cleanName,
            email: cleanEmail,
            role: 'student',
          },
          session: data.session,
          requiresEmailConfirmation: false,
        };
      }
    }

    return {
      user: {
        id: data.user?.id,
        name: cleanName,
        email: cleanEmail,
        role: 'student',
        emailConfirmationPending: true,
      },
      session: null,
      requiresEmailConfirmation,
    };
  },

  /**
   * Sign in with real Supabase Auth email & password
   */
  async login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data?.session) {
      throw formatSupabaseAuthError(error || { message: 'Invalid login credentials' });
    }

    localStorage.setItem('accessToken', data.session.access_token);
    localStorage.setItem('refreshToken', data.session.refresh_token || '');

    // Authoritative profile + protected role from backend (`public.user_roles`)
    const user = await this.getMe();
    return { user, session: data.session };
  },

  /**
   * Authenticate designated demo account via real server-side Supabase Auth flow
   */
  async demoLogin(role = 'student') {
    const response = await api.post('/auth/demo', { role });
    const payload = response.data || response;
    const session = payload.session || {
      access_token: payload.tokens?.accessToken,
      refresh_token: payload.tokens?.refreshToken,
    };

    if (!session?.access_token || !session?.refresh_token) {
      throw new Error('Demo authentication did not return a valid session.');
    }

    const { error: setErr } = await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });

    if (setErr) {
      throw new Error(setErr.message);
    }

    localStorage.setItem('accessToken', session.access_token);
    localStorage.setItem('refreshToken', session.refresh_token);

    const user = payload.user || (await this.getMe());
    return { user, session };
  },

  /**
   * Resend email confirmation link
   */
  async resendConfirmation(email) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) {
      throw formatSupabaseAuthError(error);
    }
    return { message: 'Confirmation email sent. Please check your inbox.' };
  },

  /**
   * Send password recovery email
   */
  async forgotPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      throw formatSupabaseAuthError(error);
    }
    return { message: 'Password recovery instructions have been sent to your email.' };
  },

  /**
   * Complete password reset while authenticated in recovery session
   */
  async updateRecoveryPassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw formatSupabaseAuthError(error);
    }
    return { message: 'Password updated successfully.', user: data.user };
  },

  /**
   * Logout user cleanly from Supabase Auth
   */
  async logout() {
    try {
      await supabase.auth.signOut();
    } catch (_err) {
      // Ignore network errors
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  /**
   * Get authenticated user profile and database-backed role
   */
  async getMe() {
    const response = await api.get('/auth/me');
    return response.data?.user || response.data;
  },

  /**
   * Update permitted user profile & preferences
   */
  async updateProfile(updates) {
    const response = await api.put('/auth/profile', updates);
    return response.data?.user || response.data;
  },

  /**
   * Change password with current password verification
   */
  async changePassword({ currentPassword, newPassword }) {
    const response = await api.put('/auth/password', { currentPassword, newPassword });
    return response.data || response;
  },
};

export default authService;
