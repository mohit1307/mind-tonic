import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';

export default function ExpenseCategoryChart({ stats }) {
  if (!stats || !stats.categoryBreakdown || stats.categoryBreakdown.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500 text-xs">
        No spending recorded for this month yet.
      </div>
    );
  }

  const data = stats.categoryBreakdown.map((c) => ({
    name: c.category.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
    amount: c.amount,
    percentage: c.percentage,
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-900 tracking-tight">
          Spending by Category ({stats.monthName} {stats.year})
        </h4>
        <span className="text-xs font-semibold text-slate-600">
          Total: ₹{(stats.totalSpentThisMonth || 0).toLocaleString()}
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
            />
            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="₹" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '11px',
              }}
              formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Amount']}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} fill="#0f172a" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Percentage pills */}
      <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-slate-100">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 text-2xs text-slate-700 border border-slate-200"
          >
            <span>{item.name}:</span>
            <span className="font-bold text-slate-900">{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
