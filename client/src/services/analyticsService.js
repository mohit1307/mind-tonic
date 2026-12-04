import api from './api';

const analyticsService = {
  async getOverview(params = {}) {
    const res = await api.get('/analytics/overview', { params });
    return res.data?.overview || res.overview || res.data || res;
  },
};

export default analyticsService;
