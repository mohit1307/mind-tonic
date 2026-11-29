import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import { AlertCircle } from 'lucide-react';

export default function SubjectModal({ isOpen, onClose, onSave, subject = null }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#0f172a');
  const [targetHours, setTargetHours] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (subject) {
      setName(subject.name || '');
      setCode(subject.code || '');
      setDescription(subject.description || '');
      setColor(subject.color || '#0f172a');
      setTargetHours(subject.targetHours || 20);
    } else {
      setName('');
      setCode('');
      setDescription('');
      setColor('#0f172a');
      setTargetHours(20);
    }
    setError('');
  }, [subject, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        code: code.trim(),
        description: description.trim(),
        color,
        targetHours: Number(targetHours) || 0,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save subject');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={subject ? 'Edit Subject' : 'Add New Subject'}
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
          label="Subject Name"
          placeholder="e.g. Data Structures & Algorithms, Operating Systems"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Subject Code"
            placeholder="e.g. CS-301"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <Input
            label="Target Study Hours"
            type="number"
            min="1"
            max="500"
            value={targetHours}
            onChange={(e) => setTargetHours(e.target.value)}
          />
        </div>

        <Input
          label="Description / Syllabus Overview"
          placeholder="Brief description of the course, textbook, or topics..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : subject ? 'Update Subject' : 'Create Subject'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
