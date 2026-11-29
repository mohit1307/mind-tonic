import { Clock, Lock, Coffee, Sparkles, CheckCircle2 } from 'lucide-react';
import ScheduleBlockCard from './ScheduleBlockCard';
import Button from '../common/Button';
import { formatDuration } from '../../utils/formatters';

export default function TimetableGrid({
  blocks = [],
  onStatusChange,
  onDeleteBlock,
  onRescheduleBlock,
  onGenerate,
  generating = false,
}) {
  if (blocks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
          <Sparkles size={20} strokeWidth={1.75} />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-900">No Timetable Generated Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Mind Tonic can instantly organize your pending tasks, college hours, and breaks into an optimized timeline.
          </p>
        </div>
        <Button onClick={onGenerate} loading={generating} icon={Sparkles} size="md">
          Generate Today's Routine
        </Button>
      </div>
    );
  }

  // Calculate summary metrics
  let fixedMins = 0;
  let flexibleMins = 0;
  let breakMins = 0;
  let completedCount = 0;

  blocks.forEach((b) => {
    const [sh, sm] = b.startTime.split(':').map(Number);
    const [eh, em] = b.endTime.split(':').map(Number);
    let dur = eh * 60 + em - (sh * 60 + sm);
    if (dur < 0) dur += 1440;

    if (b.type === 'fixed') fixedMins += dur;
    if (b.type === 'flexible') flexibleMins += dur;
    if (b.type === 'break') breakMins += dur;
    if (b.status === 'completed') completedCount += 1;
  });

  return (
    <div className="space-y-4">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Sparkles size={12} strokeWidth={1.75} className="text-slate-700" /> Focus Time
          </span>
          <p className="text-lg font-bold text-slate-900 mt-1">{formatDuration(flexibleMins)}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Lock size={12} strokeWidth={1.75} className="text-slate-700" /> Fixed Hours
          </span>
          <p className="text-lg font-bold text-slate-900 mt-1">{formatDuration(fixedMins)}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Coffee size={12} strokeWidth={1.75} className="text-slate-700" /> Rest Breaks
          </span>
          <p className="text-lg font-bold text-slate-900 mt-1">{formatDuration(breakMins)}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 size={12} strokeWidth={1.75} className="text-slate-700" /> Completed
          </span>
          <p className="text-lg font-bold text-slate-900 mt-1">
            {completedCount} / {blocks.filter((b) => b.type !== 'sleep').length}
          </p>
        </div>
      </div>

      {/* Sequential Timeline Blocks */}
      <div className="space-y-3">
        {blocks.map((block) => (
          <ScheduleBlockCard
            key={block._id || `${block.startTime}-${block.title}`}
            block={block}
            onStatusChange={onStatusChange}
            onDelete={onDeleteBlock}
            onReschedule={onRescheduleBlock}
          />
        ))}
      </div>
    </div>
  );
}
