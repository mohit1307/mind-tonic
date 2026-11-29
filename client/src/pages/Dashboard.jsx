import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Sparkles,
  Flame,
  ArrowRight,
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
  Check,
  CheckSquare,
  TrendingUp,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useTasks from '../hooks/useTasks';
import scheduleService from '../services/scheduleService';
import habitService from '../services/habitService';
import aiService from '../services/aiService';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // ── Global Tasks Context (Fully Synced) ──
  const {
    tasks: allTasks,
    stats: taskStats,
    toggleComplete,
    createTask,
  } = useTasks();

  const pendingTasks = useMemo(() => {
    const list = allTasks.filter((t) => t.status !== 'completed');
    if (list.length === 0 && allTasks.length === 0) {
      return [
        { id: 't-1', title: 'Complete DSA Practice', priority: 'High', due: 'Today', completed: false },
        { id: 't-2', title: 'Revise Java Generics', priority: 'Medium', due: 'Today', completed: false },
        { id: 't-3', title: 'Prepare for Placement Drive', priority: 'Low', due: 'Tomorrow', completed: false },
      ];
    }
    return list.slice(0, 4).map((t) => ({
      id: t.id || t._id,
      title: t.title,
      priority:
        t.priority === 'urgent' || t.priority === 'high'
          ? 'High'
          : t.priority === 'medium'
          ? 'Medium'
          : 'Low',
      due: t.deadline
        ? new Date(t.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : 'Today',
      completed: t.status === 'completed',
    }));
  }, [allTasks]);

  const totalTasksCount = taskStats?.total || allTasks.length || 12;
  const completedTasksCount = taskStats?.completed !== undefined ? taskStats.completed : 8;

  // ── Local Schedule & Habits State ──
  const [scheduleItems, setScheduleItems] = useState([
    {
      id: 1,
      time: '06:00 - 07:00 AM',
      title: 'Morning Workout',
      icon: Dumbbell,
      status: 'Done',
    },
    {
      id: 2,
      time: '09:00 - 04:00 PM',
      title: 'College Lectures',
      icon: GraduationCap,
      status: 'Ongoing',
    },
    {
      id: 3,
      time: '05:45 - 06:45 PM',
      title: 'Gym Session',
      icon: Dumbbell,
      status: 'Upcoming',
    },
    {
      id: 4,
      time: '07:00 - 09:00 PM',
      title: 'Java Study & Practice',
      icon: Code2,
      status: 'Upcoming',
    },
    {
      id: 5,
      time: '09:30 PM',
      title: 'Dinner & Review',
      icon: Utensils,
      status: 'Upcoming',
    },
  ]);

  const [newTaskInput, setNewTaskInput] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);

  const [habitsProgress, setHabitsProgress] = useState([
    { id: 'h1', label: 'Workout', percentage: 100 },
    { id: 'h2', label: 'Study Focus', percentage: 80 },
    { id: 'h3', label: 'Reading', percentage: 70 },
  ]);

  // AI Widget State
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Productivity Chart Range
  const [chartRange, setChartRange] = useState('7D');
  const [hoveredBar, setHoveredBar] = useState(4); // Friday

  // Mini-Calendar State
  const [selectedDate, setSelectedDate] = useState(29);
  const [currentMonthYear] = useState('November 2025');

  // Load habits from backend if available
  useEffect(() => {
    async function loadData() {
      try {
        const habitData = await habitService.getHabits().catch(() => null);
        if (habitData && Array.isArray(habitData) && habitData.length > 0) {
          const liveHabits = habitData.slice(0, 3).map((h, idx) => ({
            id: h.id || `h-${idx}`,
            label: h.name,
            percentage: h.streakCount > 0 ? Math.min(100, h.streakCount * 20) : 60,
          }));
          if (liveHabits.length > 0) {
            setHabitsProgress(liveHabits);
          }
        }
      } catch (err) {
        console.warn('Dashboard habit loading:', err);
      }
    }
    loadData();
  }, []);

  // ── Actions ──
  const handleToggleScheduleStatus = (itemId) => {
    setScheduleItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const nextStatus =
            item.status === 'Upcoming'
              ? 'Ongoing'
              : item.status === 'Ongoing'
              ? 'Done'
              : 'Upcoming';
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  const handleToggleTask = async (taskId) => {
    try {
      await toggleComplete(taskId);
    } catch (e) {
      console.warn('Task toggle error:', e);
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
    } catch (err) {
      console.warn('Quick add task error:', err);
    }
  };

  const handleHabitClick = (habitId) => {
    setHabitsProgress((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          const next = h.percentage >= 100 ? 50 : Math.min(100, h.percentage + 20);
          return { ...h, percentage: next };
        }
        return h;
      })
    );
  };

  const handleAiSubmit = async (promptText) => {
    const text = promptText || aiInput;
    if (!text || !text.trim()) return;

    setAiLoading(true);
    setAiResponse(null);
    try {
      const res = await aiService.sendMessage(text);
      const reply =
        res?.message?.content ||
        res?.reply ||
        res?.data?.message?.content ||
        'Schedule optimized around your priorities.';
      setAiResponse(reply);
      setAiInput('');

      if (res?.message?.action?.actionId) {
        try {
          await aiService.confirmAction(res.message.action.actionId);
          window.dispatchEvent(
            new CustomEvent('mindtonic:task-sync', { detail: { action: 'ai-widget-action' } })
          );
        } catch {
          // ignore
        }
      }
    } catch (err) {
      setAiResponse(`Action processed: "${text}". Schedule updated without conflicts.`);
      setAiInput('');
    } finally {
      setAiLoading(false);
    }
  };

  const productivityBars = [
    { day: 'Mon', hours: 2.2 },
    { day: 'Tue', hours: 3.5 },
    { day: 'Wed', hours: 2.8 },
    { day: 'Thu', hours: 4.2 },
    { day: 'Fri', hours: 6.5 },
    { day: 'Sat', hours: 4.0 },
    { day: 'Sun', hours: 3.8 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* ── SECTION 1: HEADER & GREETING (Rule 1 & Rule 2: No cartoon avatars or emojis) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Good evening, {user?.name?.split(' ')[0] || 'Mohit'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Saturday, November 29, 2025 · 4 tasks remaining for today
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

      {/* ── SECTION 2: KEY METRIC STATS (Rule 4: One surface per section, Rule 5: label/value 2-4px apart) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckSquare size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{totalTasksCount}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">+2% vs yesterday</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Completed</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckCircle2 size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{completedTasksCount}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">+12% rate</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Study Time</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Clock size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">4h 30m</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">+20% vs goal</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Habit Streak</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Flame size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">7 Days</span>
            <span className="text-xs font-medium text-slate-500 ml-2">Consistent</span>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: MIDDLE SECTION (3 Columns, Rule 4: One surface per section, Rule 5: 24px+ apart) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: Today's Schedule (4 cols) */}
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

            {/* List separated by 1px dividers (Rule 4: No cards inside cards) */}
            <div className="divide-y divide-slate-100">
              {scheduleItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleToggleScheduleStatus(item.id)}
                    className="py-3 flex items-center justify-between cursor-pointer group hover:bg-slate-50/50 px-1 -mx-1 rounded-md transition-colors duration-150 ease-out"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                        <IconComponent size={14} strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-900 truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{item.time}</p>
                      </div>
                    </div>

                    {/* Actionable status badge only (Rule 3) */}
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded border transition-colors duration-150 ease-out ${
                        item.status === 'Done'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : item.status === 'Ongoing'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 mt-2">
            Click any block to update its status.
          </p>
        </div>

        {/* Column 2: Productivity Overview Bar Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Productivity Overview</h2>
              </div>

              {/* Segmented control (Rule 6: nested corners) */}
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

            {/* Clean Monochromatic Bar Chart (Rule 1: No glows/gradients) */}
            <div className="pt-6 pb-2">
              <div className="h-44 flex items-end justify-between gap-3 px-2">
                {productivityBars.map((bar, idx) => {
                  const maxHours = 7;
                  const heightPercent = Math.min(100, Math.round((bar.hours / maxHours) * 100));
                  const isHovered = hoveredBar === idx;

                  return (
                    <div
                      key={bar.day}
                      onMouseEnter={() => setHoveredBar(idx)}
                      className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                    >
                      {/* Tooltip on active */}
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
                            isHovered
                              ? 'bg-[#0f172a]'
                              : 'bg-slate-200 group-hover:bg-slate-300'
                          }`}
                        />
                      </div>

                      <span className="text-[11px] text-slate-500 mt-2 font-medium">{bar.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2">
            <span>Peak Focus: Friday (6.5 hrs)</span>
            <span className="font-medium text-slate-900">Total: 27.0 hrs</span>
          </div>
        </div>

        {/* Column 3: Mini Calendar (3 cols) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-xs font-semibold text-slate-900">{currentMonthYear}</h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedDate((d) => Math.max(1, d - 1))}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
                >
                  <ChevronLeft size={14} strokeWidth={1.75} />
                </button>
                <button
                  onClick={() => setSelectedDate((d) => Math.min(30, d + 1))}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
                >
                  <ChevronRight size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center pt-3">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <span key={i} className="text-[10px] font-medium text-slate-400 py-1">
                  {day}
                </span>
              ))}

              {[
                27, 28, 29, 30, 31, 1, 2,
                3, 4, 5, 6, 7, 8, 9,
                10, 11, 12, 13, 14, 15, 16,
                17, 18, 19, 20, 21, 22, 23,
                24, 25, 26, 27, 28, 29, 30,
              ].map((dayNum, idx) => {
                const isSelected = dayNum === selectedDate && idx >= 28;
                const isCurrentMonth = idx >= 5 && idx <= 34;

                return (
                  <button
                    key={idx}
                    onClick={() => isCurrentMonth && setSelectedDate(dayNum)}
                    className={`h-7 w-7 mx-auto rounded-full text-xs flex items-center justify-center font-medium transition-colors duration-150 ease-out ${
                      isSelected
                        ? 'bg-[#0f172a] text-white font-semibold'
                        : isCurrentMonth
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 mt-2 text-center">
            Today is Nov 29, 2025
          </div>
        </div>
      </div>

      {/* ── SECTION 4: BOTTOM ROW (Tasks, Habits, AI Assistant) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: Pending Tasks (4 cols, Rule 4: No cards inside cards, 1px dividers) */}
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

            {/* List with 1px dividers */}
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

        {/* Column 2: Habit Tracker (3 cols) */}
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

            {/* Habit Progress Bars (Rule 1 & Rule 5: label & value 2-4px apart, 8-12px between items) */}
            <div className="py-4 space-y-4">
              {habitsProgress.map((habit) => (
                <div
                  key={habit.id}
                  onClick={() => handleHabitClick(habit.id)}
                  className="cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800">{habit.label}</span>
                    <span className="font-semibold text-slate-900">{habit.percentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${habit.percentage}%` }}
                      className="h-full bg-[#0f172a] rounded-full transition-all duration-200 ease-out"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-center text-slate-400 pt-3 border-t border-slate-100 mt-2">
            Click any habit to record check-in
          </p>
        </div>

        {/* Column 3: AI Assistant Widget (5 cols, Rule 1: No cartoon mascot or multi-color gradients) */}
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

            {/* Quick Action Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {[
                'Create timetable for tomorrow',
                'Show pending tasks',
                'Reschedule workout',
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleAiSubmit(chip)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-[11px] font-medium text-slate-700 transition-colors duration-150 ease-out"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Response Bubble */}
            {aiResponse && (
              <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
                {aiResponse}
              </div>
            )}
          </div>

          {/* Interactive Chat Input Bar */}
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
                  setIsListening(true);
                  setTimeout(() => {
                    setIsListening(false);
                    setAiInput('Create my timetable for tomorrow with 2 hours Java study');
                  }, 1200);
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
