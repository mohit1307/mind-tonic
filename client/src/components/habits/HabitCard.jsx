import { useState } from 'react';
import {
  Check,
  Flame,
  MoreVertical,
  Edit2,
  Trash2,
  Target,
  Droplets,
  Dumbbell,
  BookOpen,
  Brain,
  Sun,
  Moon,
  Smile,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Target,
  Droplets,
  Dumbbell,
  BookOpen,
  Brain,
  Sun,
  Moon,
  Smile,
  Zap,
  Flame,
};

export default function HabitCard({ habit, onToggle, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const IconComponent = ICON_MAP[habit.icon] || Target;
  const isDoneToday = habit.isCompletedToday;
  const habitId = habit.id || habit._id;

  return (
    <div
      className={`
        bg-white border border-slate-200 rounded-xl p-4 transition-colors duration-150 ease-out
        hover:border-slate-300 group relative flex flex-col justify-between space-y-3
      `}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: Icon & Details */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-700">
            <IconComponent size={18} strokeWidth={1.75} />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-slate-900 truncate">
                {habit.name}
              </h4>

              {/* Actionable Streak Badge */}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-3xs font-semibold ${
                  habit.currentStreak > 0
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-slate-50 text-slate-500 border border-slate-200'
                }`}
              >
                <Flame size={12} strokeWidth={1.75} className={habit.currentStreak > 0 ? 'text-amber-600' : 'text-slate-400'} />
                {habit.currentStreak} {habit.currentStreak === 1 ? 'day streak' : 'days streak'}
              </span>

              {isDoneToday && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-3xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Completed today
                </span>
              )}
            </div>

            {habit.description && (
              <p className="text-2xs text-slate-500 line-clamp-1">
                {habit.description}
              </p>
            )}

            {/* 7-Day History Mini Row */}
            <div className="pt-2 flex items-center gap-1">
              {habit.history7Days?.map((d, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div
                    className={`
                      w-6 h-6 rounded flex items-center justify-center text-3xs font-semibold
                      transition-colors duration-150 ease-out
                      ${
                        d.completed
                          ? 'bg-[#0f172a] text-white'
                          : 'bg-slate-50 text-slate-400 border border-slate-200'
                      }
                    `}
                    title={`${d.date}: ${d.completed ? 'Completed' : 'Missed'}`}
                  >
                    {d.completed ? <Check size={12} strokeWidth={2} /> : d.dayName?.charAt(0) || '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Big Toggle Checkbox & Action Menu */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => onToggle(habitId)}
            className={`
              w-8 h-8 rounded-lg flex items-center justify-center border transition-colors duration-150 ease-out
              ${
                isDoneToday
                  ? 'bg-[#0f172a] border-[#0f172a] text-white'
                  : 'bg-white border-slate-300 text-transparent hover:border-slate-900 hover:text-slate-400'
              }
            `}
            title={isDoneToday ? 'Mark incomplete for today' : 'Check-in for today'}
          >
            <Check size={16} strokeWidth={2} />
          </button>

          {/* Action Menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-out"
            >
              <MoreVertical size={16} strokeWidth={1.75} />
            </button>

            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="absolute right-0 top-full mt-1 w-28 bg-white p-1 shadow-lg border border-slate-200 z-20 rounded-lg text-xs"
              >
                <button
                  onClick={() => {
                    onEdit(habit);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-1.5 px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50 rounded transition-colors text-left"
                >
                  <Edit2 size={13} strokeWidth={1.75} />
                  Edit
                </button>
                <button
                  onClick={() => {
                    onDelete(habitId);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-1.5 px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded transition-colors text-left"
                >
                  <Trash2 size={13} strokeWidth={1.75} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
