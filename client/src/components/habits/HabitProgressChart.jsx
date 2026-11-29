import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function HabitProgressChart({ chartData = [] }) {
  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} strokeWidth={1.75} className="text-slate-700" />
          <h3 className="text-sm font-bold text-slate-900">Weekly Habit Completion Trend</h3>
        </div>
        <span className="text-2xs text-slate-500 font-medium">Past 7 Days</span>
      </div>

      <div className="h-52 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="habitSeniorGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#0f172a" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[#0f172a] text-white p-2.5 rounded-lg shadow-lg text-2xs space-y-0.5">
                      <p className="font-medium text-slate-300">{data.date} ({data.day})</p>
                      <p className="font-bold">
                        {data.completed} of {data.total} completed ({data.rate}%)
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="#0f172a"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#habitSeniorGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
