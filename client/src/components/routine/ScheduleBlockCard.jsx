import {
  Clock,
  Lock,
  Coffee,
  Moon,
  CheckCircle2,
  Trash2,
  Sparkles,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { formatDuration } from '../../utils/formatters';

const TYPE_CONFIG = {
  fixed: {
    border: 'border-l-4 border-l-slate-800',
    badge: 'bg-slate-100 text-slate-800 border-slate-200',
    icon: Lock,
    label: 'Fixed Commitment',
  },
  flexible: {
    border: 'border-l-4 border-l-[#0f172a]',
    badge: 'bg-slate-100 text-slate-800 border-slate-200',
    icon: Sparkles,
    label: 'Scheduled Task',
  },
  break: {
    border: 'border-l-4 border-l-slate-300',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
    icon: Coffee,
    label: 'Recharge Break',
  },
  sleep: {
    border: 'border-l-4 border-l-slate-300',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
    icon: Moon,
    label: 'Sleep Window',
  },
};

export default function ScheduleBlockCard({
  block,
  onStatusChange,
  onDelete,
  onReschedule,
}) {
  const config = TYPE_CONFIG[block.type] || TYPE_CONFIG.flexible;
  const Icon = config.icon;
  const isCompleted = block.status === 'completed';
  const isMissed = block.status === 'missed';
  const isRescheduled = block.status === 'rescheduled';

  const [sh, sm] = block.startTime.split(':').map(Number);
  const [eh, em] = block.endTime.split(':').map(Number);
  let durationMins = eh * 60 + em - (sh * 60 + sm);
  if (durationMins < 0) durationMins += 1440;

  return (
    <div
      className={`
        bg-white p-4 border rounded-xl transition-colors duration-150 ease-out relative ${config.border}
        ${isCompleted ? 'border-slate-200 opacity-60' : 'border-slate-200 hover:border-slate-300'}
        ${isMissed ? 'border-amber-300 bg-amber-50/20' : ''}
      `}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: Time & Icon */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-[#f4f5f8] border border-slate-200 flex-shrink-0 text-center min-w-[64px]">
            <span className="text-xs font-semibold text-slate-900">{block.startTime}</span>
            <span className="text-[10px] text-slate-400">to</span>
            <span className="text-xs font-semibold text-slate-700">{block.endTime}</span>
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${config.badge}`}>
                <Icon size={10} strokeWidth={1.75} />
                {config.label}
              </span>

              {isMissed && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                  <AlertTriangle size={10} strokeWidth={1.75} />
                  Missed
                </span>
              )}

              {isRescheduled && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  <RotateCcw size={10} strokeWidth={1.75} />
                  Rescheduled
                </span>
              )}

              {durationMins > 0 && (
                <span className="text-[10px] text-slate-500 bg-[#f4f5f8] px-1.5 py-0.5 rounded border border-slate-200 flex items-center gap-1">
                  <Clock size={10} strokeWidth={1.75} />
                  {formatDuration(durationMins)}
                </span>
              )}
            </div>

            <h4
              className={`text-xs font-semibold truncate ${
                isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {block.title}
            </h4>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {block.type === 'flexible' && !isCompleted && onReschedule && (
            <button
              onClick={() => onReschedule(block)}
              className="px-2 py-1 rounded-md text-[11px] font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors duration-150 ease-out"
              title="Reschedule block"
            >
              Reschedule
            </button>
          )}

          {block.type !== 'sleep' && (
            <button
              onClick={() => onStatusChange(block._id, isCompleted ? 'scheduled' : 'completed')}
              className={`p-1.5 rounded-md border transition-colors duration-150 ease-out ${
                isCompleted
                  ? 'bg-[#0f172a] text-white border-[#0f172a]'
                  : 'border-slate-200 hover:border-slate-400 text-slate-600'
              }`}
              title={isCompleted ? 'Mark as incomplete' : 'Mark as done'}
            >
              <CheckCircle2 size={16} strokeWidth={1.75} />
            </button>
          )}

          {block.type !== 'fixed' && block.type !== 'sleep' && (
            <button
              onClick={() => onDelete(block._id)}
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors duration-150 ease-out"
              title="Delete session"
            >
              <Trash2 size={14} strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
