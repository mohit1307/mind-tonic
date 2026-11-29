import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export default function FocusTrendChart({ data = [], totalHours = 0 }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-semibold text-slate-900 tracking-tight">
            Daily Focus Study Velocity
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Hours dedicated to deep focus study sessions over the past 7 days
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
          {totalHours} hrs total
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="h" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                color: '#0f172a',
                fontSize: '11px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
              }}
              formatter={(val) => [`${val} hours`, 'Focus Time']}
            />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="#0f172a"
              strokeWidth={2}
              fill="#f1f5f9"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
