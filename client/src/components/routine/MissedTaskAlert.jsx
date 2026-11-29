import { AlertTriangle, Clock, ArrowRight, X } from 'lucide-react';
import Button from '../common/Button';

export default function MissedTaskAlert({
  missedData,
  onQuickReschedule,
  onOpenModal,
  onDismiss,
}) {
  if (!missedData || !missedData.missedBlocks || missedData.missedBlocks.length === 0) {
    return null;
  }

  const primaryMissed = missedData.missedBlocks[0];
  const block = primaryMissed.block;
  const bestSuggestion = primaryMissed.suggestions?.[0];

  return (
    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 relative">
      <button
        onClick={onDismiss}
        className="absolute top-3 right-3 p-1 rounded text-amber-600 hover:text-amber-900 hover:bg-amber-100 transition-colors duration-150 ease-out"
        title="Dismiss alert"
      >
        <X size={16} strokeWidth={1.75} />
      </button>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pr-6">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0 mt-0.5">
            <AlertTriangle size={16} strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                Missed Task Detected
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                Was {block.startTime} - {block.endTime}
              </span>
            </div>
            <h4 className="text-xs font-semibold text-amber-900">
              "{block.title}" was not completed in its scheduled slot.
            </h4>
            {bestSuggestion ? (
              <p className="text-xs text-amber-800 flex items-center gap-1.5">
                <Clock size={12} strokeWidth={1.75} />
                Next available open slot found: <strong className="font-semibold">{bestSuggestion.startTime} - {bestSuggestion.endTime}</strong>
              </p>
            ) : (
              <p className="text-xs text-amber-700">
                No open slots remaining before bedtime. Would you like to check custom slots?
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {bestSuggestion && (
            <Button
              size="sm"
              onClick={() => onQuickReschedule(block._id, bestSuggestion.startTime, bestSuggestion.endTime)}
            >
              Apply {bestSuggestion.startTime}
            </Button>
          )}

          <Button
            size="sm"
            variant="secondary"
            onClick={() => onOpenModal(block, primaryMissed.suggestions || [])}
          >
            Review Slots
          </Button>
        </div>
      </div>
    </div>
  );
}
