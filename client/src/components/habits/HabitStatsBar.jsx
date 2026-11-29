import {
  Target,
  CheckCircle2,
  Flame,
  TrendingUp,
} from 'lucide-react';

export default function HabitStatsBar({ stats }) {
  if (!stats) return null;

  const items = [
    {
      title: 'Active Habits',
      value: stats.totalHabits || 0,
      sub: 'Tracked daily',
      icon: Target,
    },
    {
      title: "Today's Check-ins",
      value: `${stats.todayCompleted || 0} / ${stats.totalHabits || 0}`,
      sub: `${stats.todayRate || 0}% completed`,
      icon: CheckCircle2,
    },
    {
      title: 'Best Active Streak',
      value: `${stats.bestStreak || 0} Days`,
      sub: (stats.bestStreak || 0) > 0 ? 'Consistency high' : 'Start streak',
      icon: Flame,
    },
    {
      title: 'Completion Rate',
      value: `${stats.todayRate || 0}%`,
      sub: '7-day momentum',
      icon: TrendingUp,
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
