const { supabaseDb, formatDbError } = require('../db/supabaseDb');

class AnalyticsService {
  /**
   * Aggregate real user-scoped productivity analytics across all modules.
   * Zero fabricated fallback defaults: new accounts genuinely reflect 0 activity.
   */
  async getAnalyticsOverview(userId, { range = '7d' } = {}) {
    const days = range === '1y' || range === 'all' ? 30 : range === '30d' ? 30 : 7;
    const now = new Date();
    const startWindowStr = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1))
    )
      .toISOString()
      .split('T')[0];

    const [tasksRes, habitsRes, sessionsRes, expensesRes] = await Promise.all([
      supabaseDb.client.from('tasks').select('*').eq('user_id', userId),
      supabaseDb.client.from('habits').select('*').eq('user_id', userId).eq('is_active', true),
      supabaseDb.client
        .from('study_sessions')
        .select('*')
        .eq('user_id', userId)
        .gte('date', startWindowStr),
      supabaseDb.client.from('expenses').select('*').eq('user_id', userId),
    ]);

    if (tasksRes.error) throw formatDbError('tasks', 'query', tasksRes.error);
    if (habitsRes.error) throw formatDbError('habits', 'query', habitsRes.error);
    if (sessionsRes.error) throw formatDbError('study_sessions', 'query', sessionsRes.error);
    if (expensesRes.error) throw formatDbError('expenses', 'query', expensesRes.error);

    const tasks = tasksRes.data || [];
    const habits = habitsRes.data || [];
    const studySessions = sessionsRes.data || [];
    const expenses = expensesRes.data || [];

    // 1. Real Task Metrics
    let completedTasks = 0;
    let pendingTasks = 0;
    let inProgressTasks = 0;
    let overdueTasks = 0;

    tasks.forEach((t) => {
      if (t.status === 'completed') completedTasks++;
      else if (t.status === 'in_progress') inProgressTasks++;
      else pendingTasks++;

      if (t.status !== 'completed' && t.deadline && new Date(t.deadline) < now) {
        overdueTasks++;
      }
    });

    const totalTasks = tasks.length;
    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 2. Real Focus Study Trend over selected window (7D default for bar chart)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const focusTrend = [];
    let totalFocusMins = 0;
    let todayFocusMins = 0;
    const todayStr = now.toISOString().split('T')[0];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i, 0, 0, 0, 0)
      );
      const dStr = d.toISOString().split('T')[0];
      const daySessions = studySessions.filter((s) => s.date === dStr);

      const dayMins = daySessions.reduce((acc, s) => acc + (Number(s.duration_minutes) || 0), 0);
      totalFocusMins += dayMins;
      if (dStr === todayStr) todayFocusMins = dayMins;

      focusTrend.push({
        date: dStr,
        day: days <= 7 ? dayNames[d.getUTCDay()] : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        hours: Number((dayMins / 60).toFixed(1)),
        minutes: dayMins,
        sessionsCount: daySessions.length,
      });
    }

    // 3. Real Habit Metrics
    let bestHabitStreak = 0;
    let totalStreakDays = 0;
    habits.forEach((h) => {
      if ((h.current_streak || 0) > bestHabitStreak) bestHabitStreak = h.current_streak;
      totalStreakDays += h.current_streak || 0;
    });

    const habitConsistencyScore =
      habits.length > 0 ? Math.min(100, Math.round((totalStreakDays / (habits.length * 7)) * 100)) : 0;

    // 4. Real Expense & College Fee summary
    let upcomingFeeDuesCount = 0;
    let totalFeeDuesAmount = 0;
    expenses.forEach((e) => {
      if (e.is_college_fee && e.status !== 'paid') {
        upcomingFeeDuesCount++;
        totalFeeDuesAmount += Number(e.amount) || 0;
      }
    });

    // 5. Real Productivity Score (strictly 0 when user has no activity)
    const hasAnyActivity =
      totalTasks > 0 || habits.length > 0 || studySessions.length > 0;

    const taskWeight = taskCompletionRate * 0.4;
    const habitWeight = habitConsistencyScore * 0.3;
    const focusTargetHours = 20;
    const focusHoursAchieved = totalFocusMins / 60;
    const focusWeight = Math.min(100, (focusHoursAchieved / focusTargetHours) * 100) * 0.3;

    const overallProductivityScore = hasAnyActivity
      ? Math.min(100, Math.round(taskWeight + habitWeight + focusWeight))
      : 0;

    const scoreGrade = !hasAnyActivity
      ? 'No Activity Yet'
      : overallProductivityScore >= 85
      ? 'A (Peak Flow)'
      : overallProductivityScore >= 70
      ? 'B+ (High Momentum)'
      : overallProductivityScore >= 50
      ? 'B (Solid Progress)'
      : 'C (Getting Started)';

    const totalFocusHours = Number((totalFocusMins / 60).toFixed(1));
    const aiSummary = !hasAnyActivity
      ? 'Your productivity insights will appear here as you add tasks, log study sessions, and track habits.'
      : bestHabitStreak >= 7
      ? `You are on a ${bestHabitStreak}-day streak with ${completedTasks} completed tasks and ${totalFocusHours}h of focused study.`
      : `You have completed ${completedTasks} of ${totalTasks} tasks and logged ${totalFocusHours}h of study time over the last ${days} days.`;

    const formattedHabits = habits.map((h) => ({
      id: h.id,
      title: h.name,
      streak: h.current_streak || 0,
      longestStreak: h.longest_streak || 0,
    }));

    return {
      hasActivity: hasAnyActivity,
      productivityScore: overallProductivityScore,
      scoreGrade,
      taskMetrics: {
        taskCompletionRate,
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        overdueTasks,
      },
      avgStreak: bestHabitStreak,
      totalStudyMinutesToday: todayFocusMins,
      total7DayFocusHours: totalFocusHours,
      totalFocusMinutes: totalFocusMins,
      aiSummary,
      focusTrend7Days: focusTrend,
      focusTrend,
      habitStats: formattedHabits,
      metrics: {
        taskCompletionRate,
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
        habitStreakBest: bestHabitStreak,
        habitConsistencyScore,
        totalFocusHours7Days: totalFocusHours,
        upcomingFeeDuesCount,
        totalFeeDuesAmount: Number(totalFeeDuesAmount.toFixed(2)),
        overallProductivityScore,
      },
      generatedAt: now.toISOString(),
    };
  }
}

module.exports = new AnalyticsService();
