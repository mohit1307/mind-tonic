import { DollarSign, GraduationCap, Clock, PieChart } from 'lucide-react';

export default function ExpenseStats({ stats }) {
  if (!stats) return null;

  const topCategory = stats.categoryBreakdown?.[0]?.category || 'N/A';

  const items = [
    {
      label: 'Spent This Month',
      value: `₹${(stats.totalSpentThisMonth || 0).toLocaleString()}`,
      icon: DollarSign,
      sub: `${stats.monthName || 'Current'} ${stats.year || ''}`,
    },
    {
      label: 'College Fees Paid',
      value: `₹${(stats.totalCollegeFeesPaid || 0).toLocaleString()}`,
      icon: GraduationCap,
      sub: 'Tuition & Semester Challans',
    },
    {
      label: 'Pending Fees / Bills',
      value: `₹${(stats.pendingFeesAmount || 0).toLocaleString()}`,
      icon: Clock,
      sub: `${stats.pendingFeesCount || 0} fee bill(s) due`,
      badge: stats.pendingFeesCount > 0 ? 'Action required' : null,
    },
    {
      label: 'Top Spending Category',
      value: topCategory.replace('_', ' '),
      icon: PieChart,
      sub: 'Budget allocation',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div
            key={it.label}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 transition-colors duration-150 ease-out"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">
                {it.label}
              </span>
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                <Icon size={16} strokeWidth={1.75} />
              </div>
            </div>
            <div className="mt-2 space-y-0.5">
              <div className="text-xl font-bold text-slate-900 tracking-tight capitalize">
                {it.value}
              </div>
              <div className="flex items-center justify-between gap-1">
                <p className="text-2xs text-slate-500">{it.sub}</p>
                {it.badge && (
                  <span className="px-1.5 py-0.5 rounded text-3xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    {it.badge}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
