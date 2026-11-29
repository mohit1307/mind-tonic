import { BookOpen, Clock, Award, Sparkles } from 'lucide-react';

export default function LearningStats({ stats }) {
  if (!stats) return null;

  const items = [
    {
      label: 'Total Study Time',
      value: `${stats.totalStudyHours || 0} hrs`,
      icon: Clock,
    },
    {
      label: 'Subjects Tracked',
      value: stats.totalSubjects || 0,
      icon: BookOpen,
    },
    {
      label: 'Topics Mastered',
      value: `${stats.masteredTopics || 0} / ${stats.totalTopics || 0}`,
      icon: Award,
      sub: `${stats.masteryRate || 0}% mastery`,
    },
    {
      label: 'Reviews Due Today',
      value: stats.dueReviewsCount || 0,
      icon: Sparkles,
      sub: (stats.dueReviewsCount || 0) > 0 ? 'Active queue' : 'All clear',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div key={it.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {it.label}
              </span>
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
                <Icon size={14} strokeWidth={1.75} />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-xl font-bold text-slate-900 tracking-tight">{it.value}</span>
              {it.sub && <span className="text-xs text-slate-400 ml-2">{it.sub}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
