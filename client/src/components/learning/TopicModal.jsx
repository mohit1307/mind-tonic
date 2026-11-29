import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import { AlertCircle } from 'lucide-react';

export default function TopicModal({
  isOpen,
  onClose,
  onSave,
  subject = null,
  topic = null,
}) {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [confidence, setConfidence] = useState('low');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (topic) {
      setName(topic.name || '');
      setNotes(topic.notes || '');
      setDifficulty(topic.difficulty || 'medium');
      setConfidence(topic.confidence || 'low');
    } else {
      setName('');
      setNotes('');
      setDifficulty('medium');
      setConfidence('low');
    }
    setError('');
  }, [topic, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Topic name is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        notes: notes.trim(),
        difficulty,
        confidence,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save topic');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={topic ? 'Edit Topic' : `Add Topic to ${subject?.name || 'Subject'}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Topic / Chapter Name"
          placeholder="e.g. Binary Search Trees, Pointers & Memory"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              <option value="easy">Easy (Foundational)</option>
              <option value="medium">Medium (Standard)</option>
              <option value="hard">Hard (Complex / Exam focus)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Initial Confidence</label>
            <select
              value={confidence}
              onChange={(e) => setConfidence(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              <option value="low">Low (Needs multiple reviews)</option>
              <option value="medium">Medium (Understood basics)</option>
              <option value="high">High (Confident)</option>
            </select>
          </div>
        </div>

        <Input
          label="Key Notes / Formulas (Optional)"
          placeholder="Important points to recall during spaced repetition..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : topic ? 'Update Topic' : 'Add to Syllabus'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
