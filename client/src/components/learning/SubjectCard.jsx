import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Plus,
  Play,
  CheckCircle2,
  Trash2,
  Edit2,
  Clock,
} from 'lucide-react';
import Button from '../common/Button';

const CONFIDENCE_BADGES = {
  low: 'bg-rose-50 text-rose-800 border-rose-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  high: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const DIFFICULTY_BADGES = {
  easy: 'text-slate-500',
  medium: 'text-amber-700',
  hard: 'text-rose-700',
};

export default function SubjectCard({
  subject,
  onStartTimer,
  onAddTopic,
  onEditSubject,
  onDeleteSubject,
  onToggleTopicComplete,
  onDeleteTopic,
}) {
  const [expanded, setExpanded] = useState(false);

  const stats = subject.stats || {};
  const topics = subject.topics || [];
  const hoursStudied = stats.totalStudyHours || 0;
  const targetHours = subject.targetHours || 20;
  const hoursPct = stats.hoursProgressPercent || 0;
  const subjectId = subject.id || subject._id;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 transition-colors duration-150 ease-out hover:border-slate-300 space-y-4">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 flex-shrink-0">
            <BookOpen size={18} strokeWidth={1.75} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900 truncate">{subject.name}</h3>
              {subject.code && (
                <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 uppercase">
                  {subject.code}
                </span>
              )}
            </div>

            {subject.description && (
              <p className="text-2xs text-slate-500 mt-0.5 line-clamp-1">{subject.description}</p>
            )}

            {/* Target Hours Progress */}
            <div className="mt-2.5 space-y-1">
              <div className="flex items-center justify-between text-2xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock size={12} strokeWidth={1.75} />
                  {hoursStudied}h / {targetHours}h studied
                </span>
                <span className="font-semibold text-slate-700">{hoursPct}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0f172a] transition-all duration-300 ease-out"
                  style={{ width: `${Math.min(100, hoursPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            size="sm"
            onClick={() => onStartTimer(subjectId)}
            icon={Play}
          >
            Timer
          </Button>

          <button
            onClick={() => onAddTopic(subject)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
            title="Add Topic"
          >
            <Plus size={16} strokeWidth={1.75} />
          </button>

          <button
            onClick={() => onEditSubject(subject)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
            title="Edit Subject"
          >
            <Edit2 size={16} strokeWidth={1.75} />
          </button>

          <button
            onClick={() => onDeleteSubject(subjectId)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors duration-150 ease-out"
            title="Delete Subject"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Topic Count & Expand Toggle */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span>{topics.length} topics in syllabus</span>
          <span>•</span>
          <span className="text-emerald-700 font-semibold">
            {stats.completedTopics || 0} completed
          </span>
          {stats.dueCount > 0 && (
            <>
              <span>•</span>
              <span className="text-slate-900 font-semibold">
                {stats.dueCount} due for review
              </span>
            </>
          )}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium transition-colors duration-150 ease-out"
        >
          {expanded ? 'Collapse' : 'View Syllabus'}
          {expanded ? <ChevronUp size={14} strokeWidth={1.75} /> : <ChevronDown size={14} strokeWidth={1.75} />}
        </button>
      </div>

      {/* Expanded Topics List — Rule 4: One surface, separated with 1px dividers */}
      {expanded && (
        <div className="pt-1 border-t border-slate-100 divide-y divide-slate-100">
          {topics.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-3">
              No topics added yet. Click "+ Add Topic" above to populate your syllabus.
            </p>
          ) : (
            topics.map((topic) => {
              const topicId = topic.id || topic._id;
              return (
                <div
                  key={topicId}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors duration-150 ease-out group px-1"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <button
                      onClick={() =>
                        onToggleTopicComplete(subjectId, topicId, !topic.isCompleted)
                      }
                      className={`transition-colors duration-150 ease-out ${
                        topic.isCompleted
                          ? 'text-emerald-600'
                          : 'text-slate-300 hover:text-slate-600'
                      }`}
                    >
                      <CheckCircle2 size={16} strokeWidth={1.75} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-medium truncate ${
                          topic.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {topic.name}
                      </p>
                      {topic.notes && (
                        <p className="text-2xs text-slate-400 truncate">{topic.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-2xs uppercase tracking-wider font-semibold ${
                        DIFFICULTY_BADGES[topic.difficulty] || 'text-slate-400'
                      }`}
                    >
                      {topic.difficulty}
                    </span>

                    <span
                      className={`text-2xs font-semibold px-1.5 py-0.5 rounded border ${
                        CONFIDENCE_BADGES[topic.confidence] || CONFIDENCE_BADGES.low
                      }`}
                    >
                      {topic.confidence}
                    </span>

                    <button
                      onClick={() => onDeleteTopic(subjectId, topicId)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100 duration-150 ease-out"
                      title="Remove Topic"
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
