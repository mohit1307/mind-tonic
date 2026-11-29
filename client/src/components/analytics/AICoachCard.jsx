import { Sparkles, Brain, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AICoachCard({ summary }) {
  if (!summary) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex items-start gap-3.5">
        <div className="w-8 h-8 rounded-lg bg-[#0f172a] text-white flex items-center justify-center flex-shrink-0">
          <Brain size={16} strokeWidth={1.75} />
        </div>

        <div className="space-y-1 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              <Sparkles size={14} strokeWidth={1.75} className="text-slate-700" />
              Daily Performance Briefing
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
              Live
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
            {summary}
          </p>

          <div className="pt-1.5">
            <Link
              to="/app/assistant"
              className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 transition-colors duration-150 ease-out"
            >
              <span>Discuss with AI Assistant</span>
              <ArrowRight size={12} strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
