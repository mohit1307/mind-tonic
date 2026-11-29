import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import Button from '../common/Button';

export default function DateNavigator({
  selectedDate,
  onPrev,
  onNext,
  onToday,
  onChangeDate,
}) {
  const isToday =
    new Date(selectedDate).toDateString() === new Date().toDateString();

  const formattedDate = new Date(selectedDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const dateValue = new Date(selectedDate).toISOString().split('T')[0];

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200 rounded-xl">
      {/* Date display & quick picker */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
          <CalendarIcon size={16} strokeWidth={1.75} />
        </div>
        <div>
          <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-2">
            {formattedDate}
            {isToday && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                Today
              </span>
            )}
          </h3>
          <p className="text-[11px] text-slate-400">Daily Routine Timetable</p>
        </div>
      </div>

      {/* Nav Controls */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <input
          type="date"
          value={dateValue}
          onChange={(e) => {
            if (e.target.value) onChangeDate(new Date(e.target.value));
          }}
          className="bg-[#f4f5f8] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
        />

        <div className="flex items-center gap-1">
          <button
            onClick={onPrev}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 ease-out"
            title="Previous Day"
          >
            <ChevronLeft size={16} strokeWidth={1.75} />
          </button>

          <Button
            size="sm"
            variant="secondary"
            onClick={onToday}
            disabled={isToday}
          >
            Today
          </Button>

          <button
            onClick={onNext}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors duration-150 ease-out"
            title="Next Day"
          >
            <ChevronRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
