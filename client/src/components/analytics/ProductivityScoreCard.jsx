import { CheckCircle2, Flame, Clock } from 'lucide-react';
import Card from '../common/Card';

export default function ProductivityScoreCard({ score, grade, taskMetrics, avgStreak, focusHours }) {
  const taskRate = taskMetrics?.taskCompletionRate || 0;
  const habitRate = Math.min(100, (avgStreak || 0) * 20);
  const focusRate = Math.min(100, Math.round(((focusHours || 0) / 14) * 100)); // 14h weekly target

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left: Big Score & Grade */}
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-center flex-shrink-0">
            <span className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {score || 0}%
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
              Flow Score
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                {grade || 'B (Solid Progress)'}
              </span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 tracking-tight">
              Weekly Productivity Index
            </h3>
            <p className="text-xs text-slate-500 max-w-md">
              Calculated dynamically from your completed tasks, sustained habit streaks, and dedicated focus study hours.
            </p>
          </div>
        </div>

        {/* Right: Sub-pillar indicators */}
        <div className="w-full lg:w-72 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
          {/* Deliverables */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <CheckCircle2 size={14} strokeWidth={1.75} className="text-slate-900" /> Deliverables
              </span>
              <span className="font-semibold text-slate-900">{taskRate}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0f172a] transition-all duration-200 ease-out"
                style={{ width: `${taskRate}%` }}
              />
            </div>
          </div>

          {/* Habit Momentum */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <Flame size={14} strokeWidth={1.75} className="text-slate-900" /> Habit Consistency
              </span>
              <span className="font-semibold text-slate-900">{habitRate}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-600 transition-all duration-200 ease-out"
                style={{ width: `${habitRate}%` }}
              />
            </div>
          </div>

          {/* Focus Volume */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <Clock size={14} strokeWidth={1.75} className="text-slate-900" /> Deep Focus Hours
              </span>
              <span className="font-semibold text-slate-900">{focusHours || 0} hrs</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-400 transition-all duration-200 ease-out"
                style={{ width: `${focusRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
