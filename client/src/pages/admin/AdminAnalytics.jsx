import { useState, useEffect, useCallback, useMemo } from 'react';
import { BarChart3, Users, CheckCircle2, Calendar, Flame, AlertCircle, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService';
import useAuth from '../../hooks/useAuth';
import useAdminRealtime from '../../hooks/useAdminRealtime';

const RANGES = [
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
  { label: '90D', value: '90d' },
  { label: 'All', value: 'all' },
];

export default function AdminAnalytics() {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    try {
      setError('');
      const res = await adminService.getAnalytics({ range: timeframe });
      setAnalytics(res);
    } catch (err) {
      setError(err.message || 'Failed to load platform analytics.');
    } finally {
      setLoading(false);
    }
  }, [timeframe]);

  useEffect(() => {
    setLoading(true);
    fetchAnalytics();
  }, [fetchAnalytics]);

  useAdminRealtime(user?.role === 'admin', fetchAnalytics);

  const statCards = [
    {
      title: 'Daily Active Users',
      value: loading && !analytics ? '—' : analytics?.dailyActiveUsers ?? 0,
      note: `${analytics?.weeklyActiveUsers ?? 0} weekly active`,
      icon: Users,
    },
    {
      title: 'Completed Tasks',
      value: loading && !analytics ? '—' : analytics?.completedTasks ?? 0,
      note: `Selected period`,
      icon: CheckCircle2,
    },
    {
      title: 'Schedules Generated',
      value: loading && !analytics ? '—' : analytics?.schedulesGenerated ?? 0,
      note: `Selected period`,
      icon: Calendar,
    },
    {
      title: 'Active Habit Streaks',
      value: loading && !analytics ? '—' : analytics?.activeHabitStreaks ?? 0,
      note: `Streaks > 0 days`,
      icon: Flame,
    },
  ];

  const hourlyBars = useMemo(() => {
    const raw = analytics?.hourlyDistribution || [];
    const maxCount = Math.max(1, ...raw.map((r) => Number(r.count || 0)));
    return raw.map((r) => ({
      time: r.hour.slice(0, 3),
      count: Number(r.count || 0),
      pct: Math.round((Number(r.count || 0) / maxCount) * 100),
    }));
  }, [analytics?.hourlyDistribution]);

  const totalEvents = hourlyBars.reduce((acc, b) => acc + b.count, 0);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 size={20} strokeWidth={1.75} className="text-slate-800" />
            Platform Analytics & Adoption
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time database telemetry on active users, task completions, schedules, and habit streaks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-lg bg-white border border-slate-200">
            {RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => setTimeframe(r.value)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors duration-150 ease-out ${
                  timeframe === r.value
                    ? 'bg-[#0f172a] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            onClick={fetchAnalytics}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
            title="Refresh analytics"
          >
            <RefreshCw size={15} strokeWidth={1.75} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle size={15} strokeWidth={1.75} />
            {error}
          </span>
          <button onClick={fetchAnalytics} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{s.title}</span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">{s.value}</span>
                <span className="text-2xs font-medium text-slate-500">{s.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hourly Activity Distribution */}
      <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Hourly Platform Activity Distribution</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Derived directly from recorded events in public.activity_logs ({totalEvents} total events in window).
          </p>
        </div>

        {totalEvents === 0 ? (
          <div className="h-44 flex items-center justify-center border-t border-slate-100 text-xs text-slate-500">
            No recorded user activity in the selected timeframe yet.
          </div>
        ) : (
          <div className="h-44 flex items-end justify-between gap-1.5 pt-6 px-2 border-t border-slate-100">
            {hourlyBars.map((bar) => (
              <div key={bar.time} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] text-slate-500 font-mono">{bar.count}</span>
                <div
                  style={{ height: `${Math.max(4, bar.pct)}%` }}
                  className={`w-full max-w-[20px] rounded-t transition-colors duration-150 ease-out ${
                    bar.count > 0 ? 'bg-[#0f172a] hover:bg-slate-700' : 'bg-slate-100'
                  }`}
                />
                <span className="text-[10px] text-slate-500 font-medium">{bar.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
