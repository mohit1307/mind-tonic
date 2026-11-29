import { useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, CalendarClock } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { formatDuration } from '../../utils/formatters';

export default function RescheduleModal({
  isOpen,
  onClose,
  block,
  suggestions = [],
  onApply,
}) {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!block) return null;

  const blockId = block.id || block._id;

  const handleConfirm = async () => {
    let sTime = '';
    let eTime = '';

    if (useCustom) {
      if (!customStart || !customEnd) {
        setError('Please provide both custom start and end times');
        return;
      }
      sTime = customStart;
      eTime = customEnd;
    } else {
      if (!selectedSlot && suggestions.length > 0) {
        sTime = suggestions[0].startTime;
        eTime = suggestions[0].endTime;
      } else if (selectedSlot) {
        sTime = selectedSlot.startTime;
        eTime = selectedSlot.endTime;
      } else {
        setError('Please select or specify a time slot');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      await onApply(blockId, sTime, eTime);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to reschedule task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reschedule Task"
      size="md"
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-2xs font-semibold text-slate-500 uppercase tracking-wider">
            Missed Session
          </span>
          <h4 className="text-sm font-bold text-slate-900">{block.title}</h4>
          <p className="text-xs text-slate-500">
            Originally scheduled: {block.startTime} – {block.endTime}
          </p>
        </div>

        {/* Candidate Slots */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <CalendarClock size={16} strokeWidth={1.75} className="text-slate-900" />
            Recommended Available Slots
          </label>

          {suggestions.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              No automatic slots found within today's routine. You can specify a custom time below.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden bg-white">
              {suggestions.map((slot, index) => {
                const isSelected =
                  (!selectedSlot && index === 0 && !useCustom) ||
                  (selectedSlot?.startTime === slot.startTime && !useCustom);

                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setUseCustom(false);
                    }}
                    className={`
                      w-full p-3 flex items-center justify-between text-left transition-colors duration-150 ease-out
                      ${
                        isSelected
                          ? 'bg-slate-100 text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Clock size={16} strokeWidth={1.75} className="text-slate-500" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{slot.startTime} – {slot.endTime}</p>
                        <p className="text-2xs text-slate-500">{slot.label}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-2xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {formatDuration(slot.durationMins)}
                      </span>
                      {isSelected && <CheckCircle2 size={16} strokeWidth={1.75} className="text-slate-900" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Custom Slot Toggle */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useCustom}
              onChange={(e) => setUseCustom(e.target.checked)}
              className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
            />
            Or choose a custom time slot
          </label>

          {useCustom && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">Start Time</label>
                <input
                  type="time"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">End Time</label>
                <input
                  type="time"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            loading={loading}
            icon={CheckCircle2}
          >
            Confirm Reschedule
          </Button>
        </div>
      </div>
    </Modal>
  );
}
