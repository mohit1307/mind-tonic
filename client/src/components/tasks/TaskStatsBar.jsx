import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function TaskStatsBar({ stats }) {
  if (!stats) return null;

  const items = [
    {
      title: 'Total Tasks',
      value: stats.total,
      sub: 'Registered',
      icon: CheckSquare,
    },
    {
      title: 'Pending',
      value: stats.pending,
      sub: 'Actionable',
      icon: Clock,
    },
    {
      title: 'Completed',
      value: stats.completed,
      sub: `${stats.completionRate}% rate`,
      icon: CheckCircle2,
    },
    {
      title: 'Overdue',
      value: stats.overdue,
      sub: stats.overdue > 0 ? 'Requires attention' : 'All clear',
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((item) => {
        const IconComponent = item.icon;
        return (
          <div key={item.title} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{item.title}</span>
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
                <IconComponent size={14} strokeWidth={1.75} />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-xl font-bold text-slate-900 tracking-tight">{item.value}</span>
              <span className="text-xs text-slate-400 ml-2">{item.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
