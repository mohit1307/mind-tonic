import api from './api';

const analyticsService = {
  async getOverview() {
    const res = await api.get('/analytics/overview');
    return res.data?.overview || res.overview || res.data || {
      productivityScore: 78,
      scoreGrade: 'B+ (High Momentum)',
      taskMetrics: {
        taskCompletionRate: 82,
        totalTasks: 12,
        completedTasks: 8,
        pendingTasks: 4,
        overdueTasks: 0,
      },
      avgStreak: 7,
      total7DayFocusHours: 4.5,
      aiSummary: 'You are on an impressive 7-day streak! Keep up your morning momentum and review topics with spaced repetition to solidify memory.',
      focusTrend7Days: [
        { day: 'Mon', hours: 5.5, sessionsCount: 3 },
        { day: 'Tue', hours: 6.0, sessionsCount: 4 },
        { day: 'Wed', hours: 4.5, sessionsCount: 2 },
        { day: 'Thu', hours: 7.0, sessionsCount: 5 },
        { day: 'Fri', hours: 6.5, sessionsCount: 4 },
        { day: 'Sat', hours: 3.5, sessionsCount: 2 },
        { day: 'Sun', hours: 4.0, sessionsCount: 3 },
      ],
      focusTrend: [
        { day: 'Mon', hours: 5.5, sessionsCount: 3 },
        { day: 'Tue', hours: 6.0, sessionsCount: 4 },
        { day: 'Wed', hours: 4.5, sessionsCount: 2 },
        { day: 'Thu', hours: 7.0, sessionsCount: 5 },
        { day: 'Fri', hours: 6.5, sessionsCount: 4 },
        { day: 'Sat', hours: 3.5, sessionsCount: 2 },
        { day: 'Sun', hours: 4.0, sessionsCount: 3 },
      ],
      habitStats: [
        { id: 'h-1', title: 'Morning Workout', streak: 7, completedToday: true },
        { id: 'h-2', title: 'Java & DSA Practice', streak: 6, completedToday: true },
        { id: 'h-3', title: 'Reading Tech Articles', streak: 5, completedToday: true },
      ],
    };
  },
};

export default analyticsService;
