import { useState } from 'react';
import {
  BarChart3,
  Users,
  CheckCircle2,
  Calendar,
  Flame,
} from 'lucide-react';

export default function AdminAnalytics() {
  const [timeframe, setTimeframe] = useState('30D');

  const stats = [
    { title: 'Weekly Active Students', value: '2,140', change: '+18%', icon: Users },
    { title: 'Tasks Completed This Month', value: '14,320', change: '+24%', icon: CheckCircle2 },
    { title: 'Schedules Generated', value: '8,410', change: '+11%', icon: Calendar },
    { title: 'Active Habit Streaks', value: '1,890', change: '+15%', icon: Flame },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 size={20} strokeWidth={1.75} className="text-slate-800" />
            Platform Analytics & Adoption
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time telemetry on scheduling utilization, habit retention, and study sessions.
          </p>
        </div>

        <div className="flex items-center p-1 rounded-lg bg-white border border-slate-200">
          {['7D', '30D', '90D', '1Y'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors duration-150 ease-out ${
                timeframe === t
                  ? 'bg-[#0f172a] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between hover:border-slate-300 transition-colors duration-150 ease-out"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{s.title}</span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">{s.value}</span>
                <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {s.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Engagement Distribution Card */}
      <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Daily Hourly Peak Traffic Distribution</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Students interact with Mind Tonic primarily at 08:30 AM (morning routine review) and 18:00 - 21:00 PM (study & workout check-ins).
          </p>
        </div>

        <div className="h-44 flex items-end justify-between gap-2 pt-6 px-4 border-t border-slate-100">
          {[
            { time: '06h', val: 20 },
            { time: '08h', val: 85 },
            { time: '10h', val: 45 },
            { time: '12h', val: 35 },
            { time: '14h', val: 30 },
            { time: '16h', val: 60 },
            { time: '18h', val: 95 },
            { time: '20h', val: 100 },
            { time: '22h', val: 75 },
            { time: '00h', val: 25 },
          ].map((bar) => (
            <div key={bar.time} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-3xs text-slate-400 font-mono">{bar.val}%</span>
              <div
                style={{ height: `${bar.val}%` }}
                className="w-full max-w-[28px] rounded-t bg-[#0f172a] hover:bg-slate-700 transition-colors duration-150 ease-out"
              />
              <span className="text-3xs text-slate-500 font-medium">{bar.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
