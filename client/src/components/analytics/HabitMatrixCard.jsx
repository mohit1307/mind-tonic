import { Flame } from 'lucide-react';

export default function HabitMatrixCard({ habits = [] }) {
  if (habits.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 text-xs">
        No active habits tracked yet.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-900 tracking-tight flex items-center gap-1.5">
          <Flame size={16} strokeWidth={1.75} className="text-slate-700" />
          Habit Streak Consistency
        </h4>
        <span className="text-[11px] text-slate-400 font-medium">
          {habits.length} habits tracked
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {habits.map((h, i) => {
          const id = h.id || h.habitId || h._id || `habit-${i}`;
          const name = h.name || h.title || 'Habit';
          const streak = h.currentStreak ?? h.current_streak ?? h.streak ?? 0;
          const category = h.category || 'General';

          return (
            <div
              key={id}
              className="p-3 rounded-lg bg-[#f4f5f8] border border-slate-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-medium uppercase text-slate-400 block truncate">
                  {category}
                </span>
                <h5 className="text-xs font-semibold text-slate-900 truncate">{name}</h5>
              </div>

              <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800 flex-shrink-0 text-xs font-semibold">
                <Flame size={12} strokeWidth={1.75} />
                <span>{streak}d</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
