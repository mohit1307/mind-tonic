import { Sparkles } from 'lucide-react';

const SUGGESTIONS = [
  'Create my timetable for today',
  'I missed my workout. Find another time',
  'Add task: Study Java concurrency for 2 hours',
  'What tasks are pending today?',
  'Move my Java session to 7 PM',
  'How are my habits doing?',
  'Add task: Gym push day for 1 hour',
];

export default function SuggestionChips({ onSelect }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1 flex-shrink-0">
        <Sparkles size={12} strokeWidth={1.75} className="text-slate-500" />
        Ideas:
      </span>
      {SUGGESTIONS.map((text) => (
        <button
          key={text}
          onClick={() => onSelect(text)}
          className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-nowrap transition-colors duration-150 ease-out"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
