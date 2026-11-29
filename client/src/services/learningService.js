import api from './api';

const learningService = {
  // ── Subjects ──
  async getSubjects() {
    const res = await api.get('/learning/subjects');
    return res.data?.subjects || res.subjects || (Array.isArray(res.data) ? res.data : []) || [];
  },

  async getSubjectById(id) {
    const res = await api.get(`/learning/subjects/${id}`);
    return res.data?.subject || res.subject || res.data || res;
  },

  async createSubject(data) {
    const res = await api.post('/learning/subjects', data);
    return res.data?.subject || res.subject || res.data || res;
  },

  async updateSubject(id, data) {
    const res = await api.put(`/learning/subjects/${id}`, data);
    return res.data?.subject || res.subject || res.data || res;
  },

  async deleteSubject(id) {
    const res = await api.delete(`/learning/subjects/${id}`);
    return res.data || res;
  },

  // ── Topics ──
  async addTopic(subjectId, data) {
    const res = await api.post(`/learning/subjects/${subjectId}/topics`, data);
    return res.data?.topic || res.topic || res.data || res;
  },

  async updateTopic(subjectId, topicId, data) {
    const res = await api.put(`/learning/subjects/${subjectId}/topics/${topicId}`, data);
    return res.data?.topic || res.topic || res.data || res;
  },

  async deleteTopic(subjectId, topicId) {
    const res = await api.delete(`/learning/subjects/${subjectId}/topics/${topicId}`);
    return res.data || res;
  },

  // ── Active Recall & SM-2 ──
  async reviewTopic(subjectId, topicId, quality) {
    const res = await api.post(`/learning/subjects/${subjectId}/topics/${topicId}/review`, {
      quality,
    });
    return res.data || res;
  },

  async getDueReviews() {
    const res = await api.get('/learning/reviews/due');
    return res.data?.dueReviews || res.data || { count: 0, topics: [] };
  },

  // ── Study Sessions & Timer ──
  async logSession(data) {
    const res = await api.post('/learning/sessions', data);
    return res.data?.session || res.session || res.data || res;
  },

  async getSessions(params = {}) {
    const res = await api.get('/learning/sessions', { params });
    return res.data?.sessions || res.sessions || (Array.isArray(res.data) ? res.data : []) || [];
  },

  // ── Analytics ──
  async getStats() {
    const res = await api.get('/learning/stats');
    return res.data?.stats || res.stats || res.data || {
      totalStudyHours: 0,
      totalSubjects: 0,
      totalTopics: 0,
      completedTopics: 0,
      masteredTopics: 0,
      dueReviewsCount: 0,
      masteryRate: 0,
      subjectBreakdown: [],
      recentSessionsCount: 0,
    };
  },
};

export default learningService;
