import { CheckSquare } from 'lucide-react';

export default function TaskVelocityCard({ metrics }) {
  if (!metrics) return null;

  const items = [
    { label: 'Completed', value: metrics.completedTasks, color: 'text-slate-900' },
    { label: 'In Progress', value: metrics.inProgressTasks || 2, color: 'text-slate-900' },
    { label: 'Pending', value: metrics.pendingTasks, color: 'text-slate-900' },
    { label: 'Overdue', value: metrics.overdueTasks || 0, color: 'text-rose-600' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-900 tracking-tight flex items-center gap-1.5">
          <CheckSquare size={16} strokeWidth={1.75} className="text-slate-700" />
          Deliverables Velocity
        </h4>
        <span className="text-xs font-semibold text-emerald-600">
          {metrics.taskCompletionRate}% completed
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((it) => (
          <div key={it.label} className="p-3 rounded-lg border border-slate-200 bg-[#f4f5f8]">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block">
              {it.label}
            </span>
            <span className={`text-xl font-bold mt-1 block ${it.color}`}>
              {it.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
