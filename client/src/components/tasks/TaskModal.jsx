import { useState, useEffect } from 'react';
import { Lock, Clock, Calendar, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';

const DURATION_PRESETS = [
  { label: '15m', val: 15 },
  { label: '30m', val: 30 },
  { label: '45m', val: 45 },
  { label: '1h', val: 60 },
  { label: '1.5h', val: 90 },
  { label: '2h', val: 120 },
  { label: '3h', val: 180 },
];

export default function TaskModal({ isOpen, onClose, onSave, task = null }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'study',
    priority: 'medium',
    status: 'pending',
    estimatedDuration: 60,
    deadline: '',
    isFixed: false,
    fixedStartTime: '09:00',
    fixedEndTime: '16:00',
    tags: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'study',
        priority: task.priority || 'medium',
        status: task.status || 'pending',
        estimatedDuration: task.estimatedDuration || 60,
        deadline: task.deadline
          ? new Date(task.deadline).toISOString().slice(0, 16)
          : '',
        isFixed: task.isFixed || false,
        fixedStartTime: task.fixedStartTime || '09:00',
        fixedEndTime: task.fixedEndTime || '16:00',
        tags: task.tags ? task.tags.join(', ') : '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'study',
        priority: 'medium',
        status: 'pending',
        estimatedDuration: 60,
        deadline: '',
        isFixed: false,
        fixedStartTime: '09:00',
        fixedEndTime: '16:00',
        tags: '',
      });
    }
    setError('');
  }, [task, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Task title is required');
      return;
    }

    if (formData.isFixed && (!formData.fixedStartTime || !formData.fixedEndTime)) {
      setError('Fixed commitments require both start and end times');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        status: formData.status,
        estimatedDuration: Number(formData.estimatedDuration),
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        isFixed: formData.isFixed,
        fixedStartTime: formData.isFixed ? formData.fixedStartTime : null,
        fixedEndTime: formData.isFixed ? formData.fixedEndTime : null,
        tags: formData.tags
          ? formData.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      };

      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'Edit Task' : 'Create Task'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Task Title *"
          name="title"
          required
          placeholder="e.g. Study Java concurrency or College lectures"
          value={formData.title}
          onChange={handleChange}
        />

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-700">Description</label>
          <textarea
            name="description"
            rows="2"
            placeholder="Add relevant notes, links, or expectations..."
            value={formData.description}
            onChange={handleChange}
            className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
          />
        </div>

        {/* Category & Priority Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              <option value="study">Study / Learning</option>
              <option value="work">Work / Projects</option>
              <option value="personal">Personal</option>
              <option value="health">Health & Fitness</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              <option value="critical">Critical (Must do first)</option>
              <option value="high">High priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Duration with presets */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Clock size={14} strokeWidth={1.75} className="text-slate-900" />
              Estimated Duration
            </label>
            <span className="text-xs text-slate-600 font-medium">
              {formData.estimatedDuration} minutes
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {DURATION_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, estimatedDuration: p.val }))
                }
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors duration-150 ease-out ${
                  formData.estimatedDuration === p.val
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Deadline */}
        <div>
          <Input
            label="Deadline (Optional)"
            type="datetime-local"
            name="deadline"
            icon={Calendar}
            value={formData.deadline}
            onChange={handleChange}
          />
        </div>

        {/* Fixed Commitment Toggle */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <Lock size={14} strokeWidth={1.75} className="text-slate-700" />
                Fixed Commitment (Immovable)
              </span>
              <p className="text-2xs text-slate-500">
                Turn on for fixed events like College, Classes, or Work (e.g. 9:00 AM – 4:00 PM).
              </p>
            </div>
            <input
              type="checkbox"
              name="isFixed"
              checked={formData.isFixed}
              onChange={handleChange}
              className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
            />
          </div>

          {formData.isFixed && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <Input
                label="Start Time"
                type="time"
                name="fixedStartTime"
                required
                value={formData.fixedStartTime}
                onChange={handleChange}
              />
              <Input
                label="End Time"
                type="time"
                name="fixedEndTime"
                required
                value={formData.fixedEndTime}
                onChange={handleChange}
              />
            </div>
          )}
        </div>

        {/* Tags */}
        <Input
          label="Tags (Comma separated)"
          name="tags"
          placeholder="coding, exam, health"
          value={formData.tags}
          onChange={handleChange}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {task ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
