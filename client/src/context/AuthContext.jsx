import { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { supabase } from '../services/supabaseClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadUser = useCallback(async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
        setLoading(false);
        return;
      }

      localStorage.setItem('accessToken', session.access_token);
      localStorage.setItem('refreshToken', session.refresh_token || '');

      try {
        const currentUser = await authService.getMe();
        setUser(currentUser);
      } catch (err) {
        // If backend rejects suspended/invalid session, clear session
        if (err.status === 401 || err.status === 403) {
          await supabase.auth.signOut().catch(() => {});
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUser(null);
        } else {
          // If backend temporarily unreachable, keep minimal non-privileged identity (never elevate role)
          setUser({
            id: session.user.id,
            name:
              session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name ||
              session.user.email?.split('@')[0],
            email: session.user.email,
            role: 'student',
          });
        }
      }
    } catch (err) {
      console.warn('Auth session check error:', err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session) {
        localStorage.setItem('accessToken', session.access_token);
        localStorage.setItem('refreshToken', session.refresh_token || '');
        try {
          const currentUser = await authService.getMe();
          setUser(currentUser);
        } catch (err) {
          if (err.status === 401 || err.status === 403) {
            setUser(null);
          }
        }
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [loadUser]);

  const login = async (credentials) => {
    setError(null);
    try {
      const data = await authService.login(credentials);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    }
  };

  const demoLogin = async (role = 'student') => {
    setError(null);
    try {
      const data = await authService.demoLogin(role);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message || 'Demo login failed');
      throw err;
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const data = await authService.register(userData);
      if (!data.requiresEmailConfirmation && data.session) {
        setUser(data.user);
      } else {
        setUser(null);
      }
      return data;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setError(null);
    }
  };

  const updateProfile = async (updates) => {
    setError(null);
    try {
      const updatedUser = await authService.updateProfile(updates);
      setUser(updatedUser);
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    }
  };

  const changePassword = async (passwords) => {
    setError(null);
    return await authService.changePassword(passwords);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    loading,
    error,
    login,
    demoLogin,
    register,
    logout,
    updateProfile,
    changePassword,
    resendConfirmation: authService.resendConfirmation,
    forgotPassword: authService.forgotPassword,
    refreshUser: loadUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
