import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Save, Star, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';

export default function StudyTimerModal({
  isOpen,
  onClose,
  subjects = [],
  initialSubjectId = null,
  onSaveSession,
}) {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || '');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [focusRating, setFocusRating] = useState(4);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Auto-set selected subject if initialSubjectId changes or fallback to first subject
  useEffect(() => {
    if (initialSubjectId) {
      setSelectedSubjectId(initialSubjectId);
    } else if (subjects.length > 0 && !selectedSubjectId) {
      setSelectedSubjectId(subjects[0].id || subjects[0]._id);
    }
  }, [initialSubjectId, subjects, selectedSubjectId]);

  // Stopwatch timer interval
  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setIsActive(false);
      setSeconds(0);
      setNotes('');
      setError('');
    }
  }, [isOpen]);

  const currentSubject = subjects.find(
    (s) => (s.id || s._id) === selectedSubjectId
  );
  const topics = currentSubject?.topics || [];

  const formatStopwatch = (totalSecs) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleToggleTimer = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSeconds(0);
  };

  const handleSave = async () => {
    if (!selectedSubjectId) {
      setError('Please select a subject to log study time');
      return;
    }

    const durationMins = Math.max(1, Math.round(seconds / 60));

    setSaving(true);
    setError('');
    try {
      await onSaveSession({
        subjectId: selectedSubjectId,
        topicId: selectedTopicId || null,
        durationMinutes: durationMins,
        focusRating,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save study session');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Focus Study Timer"
      size="md"
    >
      <div className="space-y-5 text-center">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 text-left">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Stopwatch Display */}
        <div className="py-6 px-4 rounded-lg bg-slate-50 border border-slate-200 text-center">
          <div className="text-5xl font-mono font-bold tracking-tight text-slate-900">
            {formatStopwatch(seconds)}
          </div>
          <span className="text-xs font-medium text-slate-500 mt-2 block">
            {isActive ? 'Session in progress' : seconds > 0 ? 'Paused' : 'Ready to begin'}
          </span>
        </div>

        {/* Stopwatch Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            size="md"
            onClick={handleToggleTimer}
            icon={isActive ? Pause : Play}
          >
            {isActive ? 'Pause Timer' : seconds > 0 ? 'Resume' : 'Start Focus Session'}
          </Button>

          {seconds > 0 && (
            <Button size="md" variant="secondary" onClick={handleReset} icon={RotateCcw}>
              Reset
            </Button>
          )}
        </div>

        {/* Session Meta Form */}
        <div className="pt-4 text-left space-y-4 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedTopicId('');
                }}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-slate-400"
              >
                {subjects.map((s) => {
                  const sId = s.id || s._id;
                  return (
                    <option key={sId} value={sId}>
                      {s.name} {s.code ? `(${s.code})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Topic (Optional)
              </label>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-slate-400"
              >
                <option value="">General Subject Study</option>
                {topics.map((t) => {
                  const tId = t.id || t._id;
                  return (
                    <option key={tId} value={tId}>
                      {t.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Focus Rating (1 to 5)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFocusRating(star)}
                  className={`p-1.5 rounded-md border transition-colors duration-150 ease-out ${
                    star <= focusRating
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Star size={16} strokeWidth={1.75} className="fill-current" />
                </button>
              ))}
              <span className="text-xs text-slate-500 ml-2">
                {focusRating === 5
                  ? 'Deep Flow'
                  : focusRating === 4
                  ? 'High Focus'
                  : focusRating === 3
                  ? 'Moderate'
                  : 'Distracted'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Session Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="What did you accomplish in this block?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-slate-400"
            />
          </div>
        </div>

        {/* Save button */}
        <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            loading={saving}
            icon={Save}
            disabled={seconds === 0}
          >
            Save Session ({Math.max(1, Math.round(seconds / 60))}m)
          </Button>
        </div>
      </div>
    </Modal>
  );
}
