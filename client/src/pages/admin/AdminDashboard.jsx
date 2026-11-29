import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Calendar,
  Check,
  ChevronRight,
  TrendingUp,
  Receipt,
  FileText,
  Clock,
  Shield,
  Activity,
} from 'lucide-react';
import adminService from '../../services/adminService';

export default function AdminDashboard() {
  const [data, setData] = useState({
    metrics: {
      totalUsers: { value: '2.5K', change: '+12%' },
      totalTasks: { value: '18.7K', change: '+8%' },
      activeSchedules: { value: '1.2K', change: '+10%' },
      systemUptime: { value: '95%', change: '+10%' },
    },
    userGrowth: [
      { date: 'Nov 23', users: 1100, label: '1.1K' },
      { date: 'Nov 24', users: 1650, label: '1.6K' },
      { date: 'Nov 25', users: 2050, label: '2.0K' },
      { date: 'Nov 26', users: 2200, label: '2.2K' },
      { date: 'Nov 27', users: 2450, label: '2.4K' },
      { date: 'Nov 28', users: 2700, label: '2.7K' },
      { date: 'Nov 29', users: 2980, label: '3.0K', isPeak: true },
    ],
    topFeatures: {
      timetable: 72,
      tasks: 18,
      habits: 10,
    },
    recentUsers: [
      {
        id: 'u-1',
        name: 'Rohan Kumar',
        initials: 'RK',
        time: '2 min ago',
        role: 'Student',
        status: 'Active',
      },
      {
        id: 'u-2',
        name: 'Sneha Patel',
        initials: 'SP',
        time: '5 min ago',
        role: 'Student',
        status: 'Active',
      },
      {
        id: 'u-3',
        name: 'Aman Kapoor',
        initials: 'AK',
        time: '8 min ago',
        role: 'Student',
        status: 'Active',
      },
    ],
    activityLogs: [
      {
        id: 1,
        title: 'New user registered',
        description: 'Rohan Kumar joined via Supabase Auth',
        time: '2 min ago',
        icon: Users,
      },
      {
        id: 2,
        title: 'Schedule created',
        description: 'Conflict-free routine generated for Sneha Patel',
        time: '5 min ago',
        icon: Calendar,
      },
      {
        id: 3,
        title: 'Expense added',
        description: 'Semester lab receipt processed with OCR',
        time: '8 min ago',
        icon: Receipt,
      },
    ],
  });

  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [hoveredGrowthIndex, setHoveredGrowthIndex] = useState(6);

  useEffect(() => {
    async function fetchOverview() {
      try {
        const res = await adminService.getOverview();
        if (res) {
          const logIconMap = {
            user: Users,
            calendar: Calendar,
            expense: Receipt,
            ai: Activity,
            system: CheckCircle2,
          };

          setData((prev) => ({
            ...prev,
            metrics: res.metrics || prev.metrics,
            userGrowth: res.userGrowth || prev.userGrowth,
            topFeatures: res.topFeatures || prev.topFeatures,
            recentUsers: res.recentUsers
              ? res.recentUsers.map((u, i) => ({
                  ...u,
                  time: u.joinedAt || `${(i + 1) * 3} min ago`,
                  status: u.status === 'suspended' ? 'Suspended' : 'Active',
                }))
              : prev.recentUsers,
            activityLogs: res.activityLogs
              ? res.activityLogs.map((l) => ({
                  id: l.id,
                  title: l.title,
                  description: l.description || '',
                  time: l.time,
                  icon: logIconMap[l.iconType] || Activity,
                }))
              : prev.activityLogs,
          }));
        }
      } catch (err) {
        console.warn('Admin overview fallback:', err.message);
      }
    }
    fetchOverview();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* ── SECTION 1: HEADER & CONTROLS ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Platform metrics, student growth, and real-time operational logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['Last 7 Days', 'Last 30 Days', 'All Time'].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ease-out border ${
                dateRange === range
                  ? 'bg-[#0f172a] text-white border-[#0f172a]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* ── SECTION 2: 4 METRICS ROW (Rule 4: One surface per section, Rule 5: 2-4px label/value) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Users */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Users</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{data.metrics.totalUsers.value}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">{data.metrics.totalUsers.change}</span>
          </div>
        </div>

        {/* Metric 2: Total Tasks */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckCircle2 size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{data.metrics.totalTasks.value}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">{data.metrics.totalTasks.change}</span>
          </div>
        </div>

        {/* Metric 3: Active Schedules */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Schedules</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Calendar size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{data.metrics.activeSchedules.value}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">{data.metrics.activeSchedules.change}</span>
          </div>
        </div>

        {/* Metric 4: System Uptime */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">System Uptime</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Activity size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{data.metrics.systemUptime.value}</span>
            <span className="text-xs font-medium text-emerald-600 ml-2">{data.metrics.systemUptime.change}</span>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: CHARTS ROW (Rule 4: One surface per section) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User Growth Line Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">User Growth</h2>
              </div>
              <Link
                to="/admin/users"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View Details</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {/* Clean Monochromatic SVG Line Chart (Rule 1: No glows/gradients) */}
            <div className="pt-6 pb-2">
              <div className="h-44 w-full relative">
                <svg viewBox="0 0 700 200" className="w-full h-full overflow-visible">
                  {/* Grid Lines */}
                  {[0, 50, 100, 150].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="700"
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Clean Solid Line (Single dark accent: #0f172a) */}
                  <polyline
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="30,160 135,130 240,95 345,85 450,65 555,45 660,25"
                  />

                  {/* Data Points */}
                  {[
                    { x: 30, y: 160 },
                    { x: 135, y: 130 },
                    { x: 240, y: 95 },
                    { x: 345, y: 85 },
                    { x: 450, y: 65 },
                    { x: 555, y: 45 },
                    { x: 660, y: 25 },
                  ].map((pt, i) => (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredGrowthIndex === i ? '5' : '3.5'}
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="2"
                      className="cursor-pointer transition-all duration-150 ease-out"
                      onMouseEnter={() => setHoveredGrowthIndex(i)}
                    />
                  ))}
                </svg>
              </div>

              {/* Dates Row */}
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 px-1 font-medium">
                {data.userGrowth.map((g, i) => (
                  <span
                    key={g.date}
                    className={hoveredGrowthIndex === i ? 'text-slate-900 font-semibold' : ''}
                  >
                    {g.date}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2">
            <span>Peak Day: Nov 29 (2,980 registered)</span>
            <span className="font-medium text-slate-900">Total: 2,542 verified</span>
          </div>
        </div>

        {/* Top Features Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Activity size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Top Feature Usage</h2>
              </div>
              <span className="text-xs text-slate-400">Weekly Engagement</span>
            </div>

            {/* Progress Bars (Rule 4: One surface, clean spacing) */}
            <div className="py-6 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">Routine & Timetable</span>
                  <span className="font-semibold text-slate-900">{data.topFeatures.timetable}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${data.topFeatures.timetable}%` }}
                    className="h-full bg-[#0f172a] rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">Tasks Management</span>
                  <span className="font-semibold text-slate-900">{data.topFeatures.tasks}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${data.topFeatures.tasks}%` }}
                    className="h-full bg-slate-600 rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">Habit Consistency Tracker</span>
                  <span className="font-semibold text-slate-900">{data.topFeatures.habits}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${data.topFeatures.habits}%` }}
                    className="h-full bg-slate-400 rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 mt-2">
            Calculated from 14,200 student interaction events this week.
          </div>
        </div>
      </div>

      {/* ── SECTION 4: RECENT USERS & ACTIVITY LOGS (Rule 4: No cards inside cards, 1px dividers) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users List */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Recent Users</h2>
              </div>
              <Link
                to="/admin/users"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View All</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {/* List with 1px dividers (Rule 4: No cards inside cards) */}
            <div className="divide-y divide-slate-100">
              {data.recentUsers.map((u) => (
                <div
                  key={u.id}
                  className="py-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-medium flex-shrink-0">
                      {u.initials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{u.time}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-medium px-2 py-0.5 rounded border bg-emerald-50 text-emerald-700 border-emerald-200">
                    {u.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-2">
            <Link
              to="/admin/users"
              className="text-xs text-slate-500 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors duration-150 ease-out"
            >
              <span>Manage all registered users</span>
              <ChevronRight size={14} strokeWidth={1.75} />
            </Link>
          </div>
        </div>

        {/* Activity Logs Feed */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Activity Logs</h2>
              </div>
              <Link
                to="/admin/logs"
                className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <span>View All</span>
                <ChevronRight size={14} strokeWidth={1.75} />
              </Link>
            </div>

            {/* List with 1px dividers (Rule 4: No cards inside cards) */}
            <div className="divide-y divide-slate-100">
              {data.activityLogs.map((log) => {
                const IconComponent = log.icon;
                return (
                  <div
                    key={log.id}
                    className="py-3 flex items-start gap-3"
                  >
                    <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <IconComponent size={14} strokeWidth={1.75} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-900 truncate">{log.title}</p>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">{log.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{log.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-2">
            <Link
              to="/admin/logs"
              className="text-xs text-slate-500 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors duration-150 ease-out"
            >
              <span>Export audit trail logs</span>
              <ChevronRight size={14} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
