import { useState } from 'react';
import {
  CheckCircle2,
  Calendar,
  CheckSquare,
  Clock,
  Target,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import Button from '../common/Button';

const ACTION_TITLES = {
  create_task: { label: 'Create New Task', icon: CheckSquare },
  generate_schedule: { label: 'Generate Timetable', icon: Calendar },
  reschedule_block: { label: 'Reschedule Session', icon: Clock },
  reschedule_missed: { label: 'Reschedule Missed Task', icon: Clock },
  complete_task: { label: 'Complete Task', icon: CheckCircle2 },
  create_habit: { label: 'Create Habit', icon: Target },
  log_habit: { label: 'Habit Check-in', icon: Target },
};

export default function ActionCard({ action, onConfirm, onReject }) {
  const [loading, setLoading] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  if (!action) return null;

  const config = ACTION_TITLES[action.type] || {
    label: 'Proposed Action',
    icon: Sparkles,
  };
  const Icon = config.icon;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(action.actionId);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      await onReject(action.actionId);
    } finally {
      setRejecting(false);
    }
  };

  return (
    <div className="mt-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
          <Icon size={14} strokeWidth={1.75} className="text-slate-700" />
          {config.label}
        </span>

        {/* Actionable status badge only (Rule 3) */}
        {action.status === 'executed' && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={12} strokeWidth={1.75} />
            Executed
          </span>
        )}
      </div>

      {/* Action parameters breakdown */}
      {action.parameters && (
        <div className="text-xs space-y-1 py-1.5 border-y border-slate-200 text-slate-600">
          {action.parameters.title && (
            <div className="flex justify-between">
              <span className="text-slate-400">Title:</span>
              <span className="font-medium text-slate-900">{action.parameters.title}</span>
            </div>
          )}
          {action.parameters.estimatedDuration && (
            <div className="flex justify-between">
              <span className="text-slate-400">Duration:</span>
              <span className="font-medium text-slate-900">{action.parameters.estimatedDuration} mins</span>
            </div>
          )}
          {action.parameters.priority && (
            <div className="flex justify-between">
              <span className="text-slate-400">Priority:</span>
              <span className="font-medium capitalize text-slate-900">{action.parameters.priority}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {action.status === 'pending_confirmation' && (
        <div className="flex items-center gap-2 pt-1">
          <Button
            size="sm"
            onClick={handleConfirm}
            loading={loading}
            className="flex-1"
          >
            Confirm
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleReject}
            loading={rejecting}
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
