import { useState } from 'react';
import { Eye, EyeOff, BookOpen, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import Button from '../common/Button';

const QUALITY_BUTTONS = [
  { q: 0, label: '0 • Blackout', sub: 'Complete memory blackout' },
  { q: 1, label: '1 • Incorrect', sub: 'Remembered upon reveal' },
  { q: 2, label: '2 • Difficult', sub: 'Significant effort required' },
  { q: 3, label: '3 • Hesitant', sub: 'Recalled after brief pause' },
  { q: 4, label: '4 • Good', sub: 'Smooth recall with minor hesitation' },
  { q: 5, label: '5 • Perfect', sub: 'Instant and effortless recall' },
];

export default function SpacedReviewCard({
  topic,
  onRate,
  loading = false,
}) {
  const [revealed, setRevealed] = useState(false);

  if (!topic) return null;

  const subjectId = topic.subjectId || topic.subject?._id || topic.subject?.id;
  const topicId = topic.topicId || topic._id || topic.id;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 max-w-2xl mx-auto shadow-sm">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: topic.subjectColor || '#0f172a' }}
          />
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            {topic.subjectName} {topic.subjectCode ? `(${topic.subjectCode})` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 capitalize">
            {topic.difficulty || 'medium'}
          </span>
          <span className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
            Rep #{topic.repetitions || 0}
          </span>
        </div>
      </div>

      {/* Front: Prompt / Question */}
      <div className="py-8 px-6 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-2">
        <span className="text-2xs font-bold uppercase tracking-wider text-slate-500">
          Active Recall Prompt
        </span>
        <h3 className="text-xl font-bold text-slate-900">
          {topic.name}
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Test your memory: explain the concept, write down equations, or recall key characteristics before revealing.
        </p>
      </div>

      {/* Reveal Toggle */}
      {!revealed ? (
        <div className="text-center pt-2">
          <Button
            variant="secondary"
            icon={Eye}
            onClick={() => setRevealed(true)}
            className="w-full sm:w-auto"
          >
            Reveal Key Concepts & Notes
          </Button>
        </div>
      ) : (
        /* Back: Revealed Notes & SM-2 Rating Buttons */
        <div className="space-y-5">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <BookOpen size={14} strokeWidth={1.75} className="text-slate-900" /> Key Concepts & Notes
              </span>
              <button
                onClick={() => setRevealed(false)}
                className="text-2xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors duration-150 ease-out"
              >
                <EyeOff size={14} strokeWidth={1.75} /> Hide
              </button>
            </div>
            <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
              {topic.notes || 'No notes were recorded for this topic. Review the concept from your course material.'}
            </p>
          </div>

          {/* SM-2 Recall Rating Buttons */}
          <div className="space-y-3">
            <span className="text-2xs font-bold uppercase tracking-wider text-slate-500 block text-center">
              Rate recall quality (SM-2 Algorithm):
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {QUALITY_BUTTONS.map((btn) => (
                <button
                  key={btn.q}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setRevealed(false);
                    onRate(subjectId, topicId, btn.q);
                  }}
                  className="p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-left transition-colors duration-150 ease-out disabled:opacity-50"
                >
                  <span className="block text-xs font-semibold text-slate-900">{btn.label}</span>
                  <span className="block text-2xs text-slate-500 mt-0.5">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
