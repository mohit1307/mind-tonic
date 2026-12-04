import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import { supabase } from './supabaseClient';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach verified Supabase JWT
api.interceptors.request.use(
  async (config) => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token || localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (_err) {
      const fallbackToken = localStorage.getItem('accessToken');
      if (fallbackToken) {
        config.headers.Authorization = `Bearer ${fallbackToken}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 and normalize errors without silent mocking
api.interceptors.response.use(
  (response) => {
    // Guard against HTML fallback (e.g. misconfigured API rewrite returning index.html)
    if (typeof response.data === 'string' && response.data.trim().startsWith('<!doctype html')) {
      return Promise.reject(new Error('API endpoint returned HTML instead of JSON. Check server deployment routing.'));
    }
    return response.data;
  },
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await supabase.auth.signOut();
      } catch (_e) {
        // ignore
      }
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }

    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    const err = new Error(message);
    err.status = error.response?.status;
    err.code = error.response?.data?.error?.code;
    return Promise.reject(err);
  }
);

export default api;
