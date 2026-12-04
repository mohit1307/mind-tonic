import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Calendar,
  ChevronRight,
  TrendingUp,
  Receipt,
  FileText,
  Activity,
  AlertCircle,
  RefreshCw,
  CheckSquare,
  Flame,
  Sparkles,
  BookOpen,
  Radio,
} from 'lucide-react';
import adminService from '../../services/adminService';
import useAuth from '../../hooks/useAuth';
import useAdminRealtime from '../../hooks/useAdminRealtime';

const RANGE_OPTIONS = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'All Time', value: 'all' },
];

const FEATURE_LABELS = {
  routine: 'Routine & Timetable',
  tasks: 'Tasks Management',
  habits: 'Habit Consistency Tracker',
  ai_assistant: 'AI Assistant',
  learning: 'Learning & Study Sessions',
  documents: 'Documents & OCR',
  expenses: 'Expenses',
};

const LOG_ICON_MAP = {
  user: Users,
  calendar: Calendar,
  task: CheckSquare,
  habit: Flame,
  learning: BookOpen,
  expense: Receipt,
  ai: Sparkles,
  system: Activity,
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [hoveredGrowthIndex, setHoveredGrowthIndex] = useState(null);

  const fetchOverview = useCallback(async () => {
    try {
      setError('');
      const res = await adminService.getOverview({ range: dateRange });
      setData(res);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err.message || 'Failed to load real-time platform metrics from Supabase.');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    setLoading(true);
    fetchOverview();
  }, [fetchOverview]);

  const { realtimeStatus } = useAdminRealtime(user?.role === 'admin', fetchOverview);

  const growthPoints = useMemo(() => {
    const series = data?.userGrowth || [];
    if (series.length === 0) return [];
    const maxUsers = Math.max(1, ...series.map((s) => Number(s.users || 0)));
    const width = 660;
    const xStart = 20;
    const stepX = series.length > 1 ? width / (series.length - 1) : 0;

    return series.map((item, idx) => {
      const x = series.length === 1 ? 350 : Math.round(xStart + idx * stepX);
      const ratio = Number(item.users || 0) / maxUsers;
      const y = Math.round(165 - ratio * 135);
      return { ...item, x, y };
    });
  }, [data?.userGrowth]);

  const polylineStr = useMemo(
    () => growthPoints.map((p) => `${p.x},${p.y}`).join(' '),
    [growthPoints]
  );

  const peakDay = useMemo(() => {
    const series = data?.userGrowth || [];
    if (series.length === 0) return null;
    return series.reduce(
      (best, cur) => (Number(cur.newUsers || 0) > Number(best.newUsers || 0) ? cur : best),
      series[0]
    );
  }, [data?.userGrowth]);

  const featureRows = useMemo(() => {
    const breakdown = data?.featureBreakdown || [];
    if (breakdown.length > 0) {
      return breakdown.slice(0, 5).map((item, idx) => ({
        key: item.feature,
        label: FEATURE_LABELS[item.feature] || item.feature,
        percentage: Number(item.percentage || 0),
        count: Number(item.count || 0),
        barClass: idx === 0 ? 'bg-[#0f172a]' : idx === 1 ? 'bg-slate-600' : 'bg-slate-400',
      }));
    }
    return [
      { key: 'routine', label: 'Routine & Timetable', percentage: 0, count: 0, barClass: 'bg-[#0f172a]' },
      { key: 'tasks', label: 'Tasks Management', percentage: 0, count: 0, barClass: 'bg-slate-600' },
      { key: 'habits', label: 'Habit Consistency Tracker', percentage: 0, count: 0, barClass: 'bg-slate-400' },
    ];
  }, [data?.featureBreakdown]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* ── SECTION 1: HEADER & CONTROLS ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
              Admin Dashboard
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                realtimeStatus === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <Radio size={11} strokeWidth={2} />
              {realtimeStatus === 'connected' ? 'Realtime Live' : 'Syncing'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Platform metrics, student growth, and live audit logs
            {lastUpdated ? ` · Last updated ${lastUpdated}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setDateRange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ease-out border ${
                dateRange === opt.value
                  ? 'bg-[#0f172a] text-white border-[#0f172a]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            onClick={fetchOverview}
            disabled={loading}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors duration-150 ease-out"
            title="Refresh metrics"
          >
            <RefreshCw size={15} strokeWidth={1.75} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Error Alert (Never mask API/DB failure with fake data) */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchOverview}
            className="px-2.5 py-1 rounded-md bg-white border border-rose-200 hover:bg-rose-100 text-rose-900 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── SECTION 2: 4 METRICS ROW ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Users</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {loading && !data ? '—' : data?.metrics?.totalUsers?.value ?? '0'}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {data?.metrics?.totalUsers?.subtitle || ''}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Tasks</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <CheckCircle2 size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {loading && !data ? '—' : data?.metrics?.totalTasks?.value ?? '0'}
            </span>
            <span className="text-xs font-medium text-emerald-600">
              {data?.metrics?.totalTasks?.subtitle || ''}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Schedules</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Calendar size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {loading && !data ? '—' : data?.metrics?.activeSchedules?.value ?? '0'}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {data?.metrics?.activeSchedules?.subtitle || ''}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">System Health</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Activity size={16} strokeWidth={1.75} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {error ? 'Degraded' : loading && !data ? '—' : data?.metrics?.systemHealth?.value || 'Operational'}
            </span>
            <span className="text-xs font-medium text-emerald-600">
              {data?.metrics?.systemHealth?.subtitle || ''}
            </span>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: USER GROWTH & TOP FEATURE USAGE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User Growth Line Chart */}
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

            {growthPoints.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs text-slate-500">
                {loading ? 'Loading registration timeline...' : 'No registration history available for this period.'}
              </div>
            ) : (
              <div className="pt-6 pb-2">
                <div className="h-44 w-full relative">
                  <svg viewBox="0 0 700 200" className="w-full h-full overflow-visible">
                    {[25, 75, 125, 165].map((y) => (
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

                    {growthPoints.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={polylineStr}
                      />
                    )}

                    {growthPoints.map((pt, i) => (
                      <g key={pt.isoDate || i}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredGrowthIndex === i ? '5' : '3.5'}
                          fill="#ffffff"
                          stroke="#0f172a"
                          strokeWidth="2"
                          className="cursor-pointer transition-all duration-150 ease-out"
                          onMouseEnter={() => setHoveredGrowthIndex(i)}
                          onMouseLeave={() => setHoveredGrowthIndex(null)}
                        />
                        {hoveredGrowthIndex === i && (
                          <text
                            x={pt.x}
                            y={Math.max(14, pt.y - 12)}
                            textAnchor="middle"
                            className="fill-slate-900 text-[11px] font-semibold"
                          >
                            {pt.users} total (+{pt.newUsers})
                          </text>
                        )}
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 mt-2 px-1 font-medium">
                  {growthPoints
                    .filter((_, i) =>
                      growthPoints.length <= 8 ||
                      i === 0 ||
                      i === growthPoints.length - 1 ||
                      i % Math.ceil(growthPoints.length / 6) === 0
                    )
                    .map((g) => (
                      <span key={g.isoDate || g.date}>{g.date}</span>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2">
            <span>
              {peakDay
                ? `Peak Signups: ${peakDay.date} (+${peakDay.newUsers} registered)`
                : 'Live registration timeline'}
            </span>
            <span className="font-medium text-slate-900">
              Total: {data?.metrics?.totalUsers?.raw ?? 0} registered
            </span>
          </div>
        </div>

        {/* Top Feature Usage */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Activity size={16} strokeWidth={1.75} className="text-slate-700" />
                <h2 className="text-xs font-semibold text-slate-900">Top Feature Usage</h2>
              </div>
              <span className="text-xs text-slate-400">
                {RANGE_OPTIONS.find((r) => r.value === dateRange)?.label}
              </span>
            </div>

            <div className="py-6 space-y-4">
              {featureRows.map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span className="font-semibold text-slate-900">
                      {item.percentage}% <span className="text-slate-400 font-normal">({item.count})</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${item.percentage}%` }}
                      className={`h-full ${item.barClass} rounded-full transition-all duration-300 ease-out`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 mt-2">
            Calculated from {data?.featureTotalEvents ?? 0} recorded user interaction events.
          </div>
        </div>
      </div>

      {/* ── SECTION 4: RECENT USERS & ACTIVITY LOGS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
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

            {!data?.recentUsers || data.recentUsers.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No registered users found yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentUsers.map((u) => (
                  <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-medium flex-shrink-0">
                        {u.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{u.name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {u.email} · {u.joinedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 capitalize">
                        {u.role}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded border capitalize ${
                          u.status === 'suspended'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

        {/* Activity Logs */}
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

            {!data?.activityLogs || data.activityLogs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No platform activity events recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.activityLogs.slice(0, 5).map((log) => {
                  const IconComponent = LOG_ICON_MAP[log.iconType] || Activity;
                  return (
                    <div key={log.id} className="py-3 flex items-start gap-3">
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
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 mt-2">
            <Link
              to="/admin/logs"
              className="text-xs text-slate-500 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors duration-150 ease-out"
            >
              <span>View full audit trail logs</span>
              <ChevronRight size={14} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
