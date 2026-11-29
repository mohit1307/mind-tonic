import { useState, useEffect } from 'react';
import {
  Target,
  Droplets,
  Dumbbell,
  BookOpen,
  Brain,
  Sun,
  Moon,
  Smile,
  Zap,
  Flame,
  AlertCircle,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';

const ICONS = [
  { name: 'Target', icon: Target },
  { name: 'Droplets', icon: Droplets },
  { name: 'Dumbbell', icon: Dumbbell },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Brain', icon: Brain },
  { name: 'Sun', icon: Sun },
  { name: 'Moon', icon: Moon },
  { name: 'Smile', icon: Smile },
  { name: 'Zap', icon: Zap },
  { name: 'Flame', icon: Flame },
];

export default function HabitModal({ isOpen, onClose, onSave, habit = null }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    reminderTime: '08:00',
    color: '#0f172a',
    icon: 'Target',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name || '',
        description: habit.description || '',
        frequency: habit.frequency || 'daily',
        targetDaysPerWeek: habit.targetDaysPerWeek || 7,
        reminderTime: habit.reminderTime || '08:00',
        color: habit.color || '#0f172a',
        icon: habit.icon || 'Target',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        frequency: 'daily',
        targetDaysPerWeek: 7,
        reminderTime: '08:00',
        color: '#0f172a',
        icon: 'Target',
      });
    }
    setError('');
  }, [habit, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please provide a habit name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onSave({
        ...formData,
        targetDaysPerWeek: Number(formData.targetDaysPerWeek),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save habit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={habit ? 'Edit Habit' : 'Create New Habit'}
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
          label="Habit Name"
          name="name"
          placeholder="e.g. Read 20 Pages, Morning Workout, Practice LeetCode"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <Input
          label="Description / Purpose (Optional)"
          name="description"
          placeholder="Why this habit matters for your daily routine..."
          value={formData.description}
          onChange={handleChange}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Frequency</label>
            <select
              name="frequency"
              value={formData.frequency}
              onChange={handleChange}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly Target</option>
              <option value="weekdays">Weekdays Only</option>
              <option value="weekends">Weekends Only</option>
            </select>
          </div>

          <Input
            label="Daily Reminder Time"
            type="time"
            name="reminderTime"
            value={formData.reminderTime}
            onChange={handleChange}
          />
        </div>

        {/* Icon Selection */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-semibold text-slate-700">Select Icon</label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {ICONS.map((item) => {
              const IconComp = item.icon;
              const isSelected = formData.icon === item.name;
              return (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setFormData((prev) => ({ ...prev, icon: item.name }))}
                  className={`
                    w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 ease-out flex-shrink-0
                    ${
                      isSelected
                        ? 'bg-[#0f172a] text-white'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }
                  `}
                >
                  <IconComp size={16} strokeWidth={1.75} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : habit ? 'Update Habit' : 'Create Habit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
