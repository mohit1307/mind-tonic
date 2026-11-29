import api from './api';

const notificationService = {
  async getNotifications(params = {}) {
    const res = await api.get('/notifications', { params });
    return res.data?.notifications || res.notifications || (Array.isArray(res.data) ? res.data : []) || [];
  },

  async getUnreadCount() {
    const res = await api.get('/notifications/unread-count');
    return res.data?.unreadCount ?? res.unreadCount ?? 0;
  },

  async markAsRead(id) {
    const res = await api.put(`/notifications/${id}/read`);
    return res.data?.notification || res.notification || res.data || res;
  },

  async markAllAsRead() {
    const res = await api.put('/notifications/mark-all-read');
    return res.data || res;
  },

  async deleteNotification(id) {
    const res = await api.delete(`/notifications/${id}`);
    return res.data || res;
  },

  async clearAll() {
    const res = await api.delete('/notifications/clear-all');
    return res.data || res;
  },
};

export default notificationService;
