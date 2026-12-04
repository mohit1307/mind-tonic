import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Sparkles,
  Flame,
  Plus,
  Send,
  Mic,
  ChevronLeft,
  ChevronRight,
  Circle,
  Dumbbell,
  GraduationCap,
  Code2,
  Utensils,
  CheckSquare,
  TrendingUp,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useTasks from '../hooks/useTasks';
import scheduleService from '../services/scheduleService';
import habitService from '../services/habitService';
import analyticsService from '../services/analyticsService';
import aiService from '../services/aiService';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatStudyDuration(totalMinutes = 0) {
  const mins = Math.max(0, Math.round(totalMinutes));
  if (mins === 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function getBlockIcon(category = '', title = '') {
  const lower = `${category} ${title}`.toLowerCase();
  if (lower.includes('workout') || lower.includes('gym') || lower.includes('health')) return Dumbbell;
  if (lower.includes('college') || lower.includes('lecture') || lower.includes('class')) return GraduationCap;
  if (lower.includes('code') || lower.includes('java') || lower.includes('dsa') || lower.includes('study')) return Code2;
  if (lower.includes('dinner') || lower.includes('lunch') || lower.includes('meal') || lower.includes('break')) return Utensils;
  return Clock;
}

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [unauthorizedNotice, setUnauthorizedNotice] = useState(
    location.state?.unauthorizedMessage || ''
  );

  // ── Real Tasks Context (User-Scoped, Zero Seed Defaults) ──
  const {
    tasks: allTasks,
    stats: taskStats,
    loading: tasksLoading,
    error: tasksError,
    toggleComplete,
    createTask,
    refreshTasks,
  } = useTasks();

  const pendingTasks = useMemo(() => {
    return allTasks
      .filter((t) => t.status !== 'completed')
      .slice(0, 5)
      .map((t) => ({
        id: t.id || t._id,
        title: t.title,
        priority:
          t.priority === 'urgent' || t.priority === 'critical' || t.priority === 'high'
            ? 'High'
            : t.priority === 'medium'
            ? 'Medium'
            : 'Low',
        due: t.deadline
          ? new Date(t.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : 'No deadline',
        completed: t.status === 'completed',
      }));
  }, [allTasks]);

  const totalTasksCount = taskStats?.total ?? 0;
  const completedTasksCount = taskStats?.completed ?? 0;
  const completionRate = taskStats?.completionRate ?? 0;

  // ── Real Schedule, Habits, Analytics State ──
  const [scheduleBlocks, setScheduleBlocks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [habitStats, setHabitStats] = useState({ bestStreak: 0, todayCompleted: 0, totalHabits: 0 });
  const [analytics, setAnalytics] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  // Quick Task Add
  const [newTaskInput, setNewTaskInput] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);

  // AI Widget
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Productivity Chart Range
  const [chartRange, setChartRange] = useState('7D');
  const [hoveredBar, setHoveredBar] = useState(null);

  // Real Dynamic Calendar State
  const today = useMemo(() => new Date(), []);
  const [calendarMonthDate, setCalendarMonthDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const rangeParam = chartRange === '1Y' ? '1y' : chartRange === '30D' ? '30d' : '7d';

      const [schedRes, habitsListRes, habitStatsRes, analyticsRes] = await Promise.all([
        scheduleService.getScheduleByDate(todayStr),
        habitService.getHabits(),
        habitService.getStats(),
        analyticsService.getOverview({ range: rangeParam }),
      ]);

      setScheduleBlocks(Array.isArray(schedRes?.blocks) ? schedRes.blocks : []);
      setHabits(Array.isArray(habitsListRes) ? habitsListRes : []);
      setHabitStats(habitStatsRes || { bestStreak: 0, todayCompleted: 0, totalHabits: 0 });
      setAnalytics(analyticsRes || null);
    } catch (err) {
      setDashboardError(err.message || 'Unable to load dashboard data from Supabase.');
    } finally {
      setDashboardLoading(false);
    }
  }, [user?.id, chartRange]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Listen to global task/schedule sync events
  useEffect(() => {
    const onSync = () => {
      loadDashboardData();
    };
    window.addEventListener('mindtonic:task-sync', onSync);
    return () => window.removeEventListener('mindtonic:task-sync', onSync);
  }, [loadDashboardData]);

  // ── Actions ──
  const handleToggleScheduleStatus = async (block) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const nextStatus = block.status === 'completed' ? 'scheduled' : 'completed';
    try {
      const updated = await scheduleService.updateBlock(todayStr, block.id || block._id, {
        status: nextStatus,
      });
      if (Array.isArray(updated?.blocks)) {
        setScheduleBlocks(updated.blocks);
      }
      refreshTasks();
    } catch (err) {
      setDashboardError(err.message || 'Failed to update schedule block.');
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      await toggleComplete(taskId);
      loadDashboardData();
    } catch (err) {
      setDashboardError(err.message || 'Failed to update task.');
    }
  };

  const handleQuickAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const title = newTaskInput.trim();
    setNewTaskInput('');
    setShowAddTask(false);

    try {
      await createTask({
        title,
        priority: 'medium',
        category: 'study',
        deadline: new Date().toISOString(),
      });
      loadDashboardData();
    } catch (err) {
      setDashboardError(err.message || 'Failed to create task.');
    }
  };

  const handleHabitClick = async (habitId) => {
    try {
      await habitService.toggleHabit(habitId, new Date());
      await loadDashboardData();
    } catch (err) {
      setDashboardError(err.message || 'Failed to record habit check-in.');
    }
  };

  const handleAiSubmit = async (promptText) => {
    const text = (promptText || aiInput).trim();
    if (!text) return;

    setAiLoading(true);
    setAiResponse(null);
    setAiError('');
    try {
      const res = await aiService.sendMessage(text);
      const reply =
        res?.message?.content ||
        res?.reply ||
        res?.data?.message?.content ||
        'Request processed.';
      setAiResponse(reply);
      setAiInput('');

      if (res?.message?.action?.actionId) {
        try {
          await aiService.confirmAction(res.message.action.actionId);
          window.dispatchEvent(
            new CustomEvent('mindtonic:task-sync', { detail: { action: 'ai-widget-action' } })
          );
          refreshTasks();
          loadDashboardData();
        } catch (actionErr) {
          setAiError(actionErr.message || 'Action confirmation failed.');
        }
      }
    } catch (err) {
      setAiError(err.message || 'Failed to reach AI Assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  // Real Calendar Matrix
  const calendarCells = useMemo(() => {
    const year = calendarMonthDate.getFullYear();
    const month = calendarMonthDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({ day: prevMonthDays - i, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, inMonth: true });
    }
    while (cells.length < 35 || cells.length % 7 !== 0) {
      cells.push({ day: cells.length - startOffset - daysInMonth + 1, inMonth: false });
    }
    return cells;
  }, [calendarMonthDate]);

  const monthLabel = calendarMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const focusTrend = useMemo(() => {
    const list = analytics?.focusTrend || analytics?.focusTrend7Days || [];
    if (chartRange === '7D') return list.slice(-7);
    if (chartRange === '30D') return list.slice(-14);
    return list;
  }, [analytics, chartRange]);

  const maxFocusHours = useMemo(() => {
    const vals = focusTrend.map((b) => Number(b.hours || 0));
    return Math.max(1, ...vals);
  }, [focusTrend]);

  const totalFocusMinutes = analytics?.totalFocusMinutes ?? 0;
  const peakFocusBar = useMemo(() => {
    if (focusTrend.length === 0) return null;
    return focusTrend.reduce(
      (best, cur) => (Number(cur.hours) > Number(best.hours) ? cur : best),
      focusTrend[0]
    );
  }, [focusTrend]);

  const bestStreak = habitStats?.bestStreak ?? 0;
  const formattedToday = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const activeScheduleBlocks = scheduleBlocks.filter((b) => b.type !== 'sleep');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Unauthorized Admin Redirect Notice */}
      {unauthorizedNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{unauthorizedNotice}</span>
          </div>
          <button
            onClick={() => setUnauthorizedNotice('')}
            className="text-xs font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Explicit Error Banner (Never hide DB failure as zero) */}
      {(dashboardError || tasksError) && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{dashboardError || tasksError}</span>
          </div>
          <button
            onClick={() => {
              refreshTasks();
              loadDashboardData();
            }}
            className="px-2.5 py-1 rounded-md bg-white border border-rose-200 hover:bg-rose-100 text-rose-900 font-semibold flex items-center gap-1"
          >
            <RefreshCw size={12} strokeWidth={1.75} />
            Retry
          </button>
        </div>
      )}

      {/* ── SECTION 1: HEADER & GREETING ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {formattedToday} ·{' '}
            {taskStats?.pending === 0
              ? 'No pending tasks remaining'
              : `${taskStats?.pending ?? 0} task${(taskStats?.pending ?? 0) === 1 ? '' : 's'} remaining`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/app/routine"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors duration-150 ease-out"
          >
            <CalendarIcon size={14} strokeWidth={1.75} />
            <span>Today's Routine</span>
          </Link>

          <Link
            to="/app/tasks"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-xs font-medium text-white transition-colors duration-150 ease-out"
          >
            <Plus size={14} strokeWidth={1.75} />
            <span>New Task</span>
          </Link>
        </div>
      </div>

      {/* ── SECTION 2: REAL KEY METRICS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckSquare size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {tasksLoading ? '—' : totalTasksCount}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-2">
              {taskStats?.pending ?? 0} pending
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Completed</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckCircle2 size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {tasksLoading ? '—' : completedTasksCount}
            </span>
            <span className="text-xs font-medium text-emerald-600 ml-2">
              {completionRate}% rate
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Study Time</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Clock size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {dashboardLoading ? '—' : formatStudyDuration(totalFocusMinutes)}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-2">
              {chartRange} window
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Habit Streak</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Flame size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {dashboardLoading ? '—' : `${bestStreak} Day${bestStreak === 1 ? '' : 's'}`}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-2">
              {habits.length} active
            </span>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: SCHEDULE, PRODUCTIVITY CHART & CALENDAR ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: Today's Schedule */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Today's Schedule</h2>
              </div>
              <Link
                to="/app/routine"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View all</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {activeScheduleBlocks.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  Your timetable is empty. Generate your daily routine.
                </p>
                <Link
                  to="/app/routine"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-medium"
                >
                  Generate Daily Routine
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeScheduleBlocks.slice(0, 6).map((item) => {
                  const IconComponent = getBlockIcon(item.category, item.title);
                  const statusLabel =
                    item.status === 'completed'
                      ? 'Done'
                      : item.status === 'missed'
                      ? 'Missed'
                      : item.type === 'fixed'
                      ? 'Fixed'
                      : 'Scheduled';
                  return (
                    <div
                      key={item.id || item._id}
                      onClick={() => handleToggleScheduleStatus(item)}
                      className="py-3 flex items-center justify-between cursor-pointer group hover:bg-slate-50/50 px-1 -mx-1 rounded-md transition-colors duration-150 ease-out"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                          <IconComponent size={14} strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-900 truncate">{item.title}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {item.startTime} – {item.endTime}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded border transition-colors duration-150 ease-out ${
                          item.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.status === 'missed'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 mt-2">
            {activeScheduleBlocks.length > 0
              ? 'Click any block to mark completed.'
              : 'Synced with your Supabase schedule.'}
          </p>
        </div>

        {/* Column 2: Productivity Overview Bar Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Productivity Overview</h2>
              </div>

              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                {['7D', '30D', '1Y'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setChartRange(range)}
                    className={`px-2.5 py-0.5 rounded-md font-medium transition-colors duration-150 ease-out ${
                      chartRange === range
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            {totalFocusMinutes === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-slate-500">
                  Your productivity insights will appear here as you use Mind Tonic.
                </p>
                <Link
                  to="/app/learning"
                  className="mt-3 text-xs font-semibold text-slate-900 hover:underline"
                >
                  Log your first focus study session →
                </Link>
              </div>
            ) : (
              <div className="pt-6 pb-2">
                <div className="h-44 flex items-end justify-between gap-2 px-2">
                  {focusTrend.map((bar, idx) => {
                    const heightPercent =
                      bar.hours > 0
                        ? Math.max(8, Math.min(100, Math.round((bar.hours / maxFocusHours) * 100)))
                        : 4;
                    const isHovered = hoveredBar === idx;

                    return (
                      <div
                        key={bar.date || bar.day || idx}
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                        className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                      >
                        <div
                          className={`text-[10px] font-medium text-slate-700 mb-1 transition-opacity duration-150 ease-out ${
                            isHovered ? 'opacity-100' : 'opacity-0'
                          }`}
                        >
                          {bar.hours}h
                        </div>

                        <div className="w-full max-w-[28px] h-full flex items-end">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-t transition-colors duration-150 ease-out ${
                              bar.hours === 0
                                ? 'bg-slate-100'
                                : isHovered
                                ? 'bg-[#0f172a]'
                                : 'bg-slate-300 group-hover:bg-slate-400'
                            }`}
                          />
                        </div>

                        <span className="text-[10px] text-slate-500 mt-2 font-medium truncate max-w-full">
                          {bar.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2">
            <span>
              {peakFocusBar && peakFocusBar.hours > 0
                ? `Peak: ${peakFocusBar.day} (${peakFocusBar.hours} hrs)`
                : 'No focus sessions recorded'}
            </span>
            <span className="font-medium text-slate-900">
              Total: {Number((totalFocusMinutes / 60).toFixed(1))} hrs
            </span>
          </div>
        </div>

        {/* Column 3: Dynamic Live Calendar */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-900">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setCalendarMonthDate(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
                >
                  <ChevronLeft size={14} strokeWidth={1.75} />
                </button>
                <button
                  onClick={() =>
                    setCalendarMonthDate(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
                >
                  <ChevronRight size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center pt-3">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <span key={i} className="text-[10px] font-medium text-slate-400 py-1">
                  {day}
                </span>
              ))}

              {calendarCells.map((cell, idx) => {
                const isCurrentMonthToday =
                  cell.inMonth &&
                  calendarMonthDate.getFullYear() === today.getFullYear() &&
                  calendarMonthDate.getMonth() === today.getMonth() &&
                  cell.day === today.getDate();
                const isSelected = cell.inMonth && cell.day === selectedDay;

                return (
                  <button
                    key={idx}
                    onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                    className={`h-7 w-7 mx-auto rounded-full text-xs flex items-center justify-center font-medium transition-colors duration-150 ease-out ${
                      isSelected || isCurrentMonthToday
                        ? 'bg-[#0f172a] text-white font-semibold'
                        : cell.inMonth
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-slate-300'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2 text-center">
            Today is {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* ── SECTION 4: PENDING TASKS, HABITS & AI ASSISTANT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: Pending Tasks */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CheckSquare size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Pending Tasks</h2>
              </div>
              <Link
                to="/app/tasks"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View all</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {pendingTasks.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-slate-500">
                  No tasks yet. Create your first task.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTask(task.id)}
                    className="py-3 flex items-center justify-between cursor-pointer group hover:bg-slate-50/50 px-1 -mx-1 rounded-md transition-colors duration-150 ease-out"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        className="text-slate-400 group-hover:text-slate-700 flex-shrink-0"
                      >
                        <Circle size={16} strokeWidth={1.75} />
                      </button>
                      <span className="text-xs font-medium text-slate-900 truncate">{task.title}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                          task.priority === 'High'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : task.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[10px] text-slate-400">{task.due}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showAddTask && (
              <form onSubmit={handleQuickAddTask} className="mt-3">
                <input
                  type="text"
                  autoFocus
                  value={newTaskInput}
                  onChange={(e) => setNewTaskInput(e.target.value)}
                  placeholder="Task title (press Enter to save)..."
                  className="w-full bg-[#f4f5f8] text-xs text-slate-900 placeholder-slate-400 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
                />
              </form>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 mt-2">
            <button
              onClick={() => setShowAddTask(!showAddTask)}
              className="w-full py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center justify-center gap-2 transition-colors duration-150 ease-out"
            >
              <Plus size={14} strokeWidth={1.75} />
              <span>{showAddTask ? 'Cancel' : 'Add New Task'}</span>
            </button>
          </div>
        </div>

        {/* Column 2: Habit Consistency */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Flame size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Habit Consistency</h2>
              </div>
              <Link
                to="/app/habits"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View all</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {habits.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  Start tracking your habits to see your progress.
                </p>
                <Link
                  to="/app/habits"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
                >
                  Create your first habit →
                </Link>
              </div>
            ) : (
              <div className="py-4 space-y-4">
                {habits.slice(0, 4).map((habit) => {
                  const completedDays = (habit.history7Days || []).filter((d) => d.completed).length;
                  const percentage = habit.history7Days?.length
                    ? Math.round((completedDays / habit.history7Days.length) * 100)
                    : habit.isCompletedToday
                    ? 100
                    : 0;
                  return (
                    <div
                      key={habit.id || habit._id}
                      onClick={() => handleHabitClick(habit.id || habit._id)}
                      className="cursor-pointer group"
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-800 truncate pr-2">
                          {habit.name}
                          {habit.isCompletedToday ? ' ✓' : ''}
                        </span>
                        <span className="font-semibold text-slate-900 flex-shrink-0">
                          {percentage}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${percentage}%` }}
                          className="h-full bg-[#0f172a] rounded-full transition-all duration-200 ease-out"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[11px] text-center text-slate-400 pt-3 border-t border-slate-100 mt-2">
            {habits.length > 0 ? 'Click any habit to toggle today check-in' : 'Synced with Habit Tracker'}
          </p>
        </div>

        {/* Column 3: AI Assistant Widget */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">AI Assistant</h2>
              </div>
              <Link
                to="/app/assistant"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>Full Chat</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {[
                'Create timetable for today',
                'Show pending tasks',
                'Show my habits',
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleAiSubmit(chip)}
                  disabled={aiLoading}
                  className="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-[11px] font-medium text-slate-700 transition-colors duration-150 ease-out disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            {aiError && (
              <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-line">
                {aiResponse}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAiSubmit(aiInput);
              }}
              className="relative flex items-center"
            >
              <button
                type="button"
                onClick={() => {
                  const SpeechRecognition =
                    window.SpeechRecognition || window.webkitSpeechRecognition;
                  if (!SpeechRecognition) {
                    setAiError('Voice recognition is not supported in this browser.');
                    return;
                  }
                  const recognition = new SpeechRecognition();
                  recognition.lang = 'en-US';
                  setIsListening(true);
                  recognition.onresult = (evt) => {
                    setAiInput(evt.results[0][0].transcript);
                  };
                  recognition.onend = () => setIsListening(false);
                  recognition.onerror = () => setIsListening(false);
                  recognition.start();
                }}
                className={`absolute left-3 text-slate-400 hover:text-slate-700 transition-colors duration-150 ease-out ${
                  isListening ? 'text-rose-500' : ''
                }`}
                title="Voice Input"
              >
                <Mic size={16} strokeWidth={1.75} />
              </button>

              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder={isListening ? 'Listening...' : 'Ask anything or command a schedule change...'}
                className="w-full bg-[#f4f5f8] text-slate-900 placeholder-slate-400 text-xs pl-9 pr-10 py-2.5 rounded-lg border border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none transition-colors duration-150 ease-out"
              />

              <button
                type="submit"
                disabled={aiLoading}
                className="absolute right-2 p-1.5 rounded-md bg-[#0f172a] hover:bg-slate-800 text-white transition-colors duration-150 ease-out disabled:opacity-50"
              >
                <Send size={14} strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
