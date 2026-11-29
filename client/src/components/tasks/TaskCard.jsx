import {
  Check,
  Clock,
  Calendar,
  Lock,
  MoreVertical,
  Trash2,
  Edit2,
  Tag,
  AlertTriangle,
} from 'lucide-react';
import { useState } from 'react';
import Badge from '../common/Badge';
import { formatDuration, formatDate, formatTime } from '../../utils/formatters';

const PRIORITY_BADGES = {
  critical: { color: 'danger', label: 'Critical' },
  high: { color: 'warning', label: 'High' },
  medium: { color: 'secondary', label: 'Medium' },
  low: { color: 'neutral', label: 'Low' },
};

export default function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isCompleted = task.status === 'completed';
  const priorityInfo = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;

  const isOverdue =
    !isCompleted && task.deadline && new Date(task.deadline) < new Date();

  return (
    <div
      className={`
        bg-white p-4 border rounded-xl transition-colors duration-150 ease-out relative
        ${isCompleted ? 'border-slate-200 opacity-60' : 'border-slate-200 hover:border-slate-300'}
        ${isOverdue ? 'border-rose-300 bg-rose-50/20' : ''}
      `}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion checkbox button */}
        <button
          onClick={() => onToggleComplete(task._id)}
          className={`
            mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0
            transition-colors duration-150 ease-out
            ${
              isCompleted
                ? 'bg-[#0f172a] border-[#0f172a] text-white'
                : 'border-slate-300 hover:border-slate-600 bg-white'
            }
          `}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
        >
          {isCompleted && <Check size={14} strokeWidth={2} />}
        </button>

        {/* Task details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4
              className={`text-xs font-semibold truncate ${
                isCompleted
                  ? 'line-through text-slate-400'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h4>

            {/* Fixed Commitment indicator */}
            {task.isFixed && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                <Lock size={10} strokeWidth={1.75} />
                Fixed {task.fixedStartTime} - {task.fixedEndTime}
              </span>
            )}
          </div>

          {task.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Metadata pill badges */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge color={priorityInfo.color} size="sm">
              {priorityInfo.label}
            </Badge>

            {task.category && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 capitalize">
                {task.category}
              </span>
            )}

            {task.estimatedDuration && (
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock size={12} strokeWidth={1.75} />
                {formatDuration(task.estimatedDuration)}
              </span>
            )}

            {task.deadline && (
              <span
                className={`text-[11px] flex items-center gap-1 font-medium ${
                  isOverdue ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                <Calendar size={12} strokeWidth={1.75} />
                {isOverdue ? 'Overdue: ' : 'Due: '}
                {formatDate(task.deadline)}
              </span>
            )}
          </div>
        </div>

        {/* Action button menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
          >
            <MoreVertical size={16} strokeWidth={1.75} />
          </button>

          {menuOpen && (
            <div
              onMouseLeave={() => setMenuOpen(false)}
              className="absolute right-0 mt-1 w-36 bg-white border border-slate-200 rounded-lg p-1 shadow-lg z-20"
            >
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 rounded transition-colors duration-150 ease-out"
              >
                <Edit2 size={12} strokeWidth={1.75} />
                <span>Edit Task</span>
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(task._id);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded transition-colors duration-150 ease-out"
              >
                <Trash2 size={12} strokeWidth={1.75} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
