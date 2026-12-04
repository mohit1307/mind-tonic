import api from './api';

export const adminService = {
  /**
   * Get unified admin dashboard overview metrics with date range filtering
   */
  async getOverview(params = {}) {
    const response = await api.get('/admin/overview', { params });
    return response.data;
  },

  /**
   * Get platform-wide analytics metrics & hourly engagement
   */
  async getAnalytics(params = {}) {
    const response = await api.get('/admin/analytics', { params });
    return response.data;
  },

  /**
   * Get registered users list with search & filter
   */
  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  /**
   * Update user status (active / suspended)
   */
  async updateUserStatus(userId, status) {
    const response = await api.patch(`/admin/users/${userId}/status`, { status });
    return response.data;
  },

  /**
   * Get platform activity & audit logs
   */
  async getLogs(params = {}) {
    const response = await api.get('/admin/logs', { params });
    return response.data;
  },

  /**
   * Get platform website settings
   */
  async getSettings() {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  /**
   * Update platform website settings
   */
  async updateSettings(settings) {
    const response = await api.post('/admin/settings', settings);
    return response.data;
  },
};

export default adminService;
