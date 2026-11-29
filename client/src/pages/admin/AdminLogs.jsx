import { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle2,
  Calendar,
  Receipt,
  Sparkles,
  Server,
  RefreshCw,
} from 'lucide-react';
import adminService from '../../services/adminService';

export default function AdminLogs() {
  const [logs, setLogs] = useState([
    {
      id: 'log-1',
      iconType: 'user',
      title: 'New user registered',
      description: 'Rohan Kumar joined via Supabase Auth from CSE department',
      time: '2 min ago',
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: 'log-2',
      iconType: 'calendar',
      title: 'Schedule created',
      description: 'Conflict-free routine generated for Sneha Patel (5 tasks allocated)',
      time: '5 min ago',
      timestamp: new Date(Date.now() - 5 * 60000).toLocaleTimeString(),
    },
    {
      id: 'log-3',
      iconType: 'expense',
      title: 'Expense added',
      description: '₹4,500 semester lab receipt processed with automated OCR',
      time: '8 min ago',
      timestamp: new Date(Date.now() - 8 * 60000).toLocaleTimeString(),
    },
    {
      id: 'log-4',
      iconType: 'ai',
      title: 'AI Assistant timetable adapted',
      description: 'Dynamic schedule shifted gym around DSA study block without college collision',
      time: '14 min ago',
      timestamp: new Date(Date.now() - 14 * 60000).toLocaleTimeString(),
    },
    {
      id: 'log-5',
      iconType: 'system',
      title: 'PostgreSQL backup snapshot verified',
      description: '14 Supabase relational tables synchronized without latency or schema errors',
      time: '35 min ago',
      timestamp: new Date(Date.now() - 35 * 60000).toLocaleTimeString(),
    },
  ]);

  const fetchLogs = async () => {
    try {
      const res = await adminService.getLogs();
      if (res?.logs?.length > 0) {
        setLogs(res.logs);
      }
    } catch (err) {
      console.warn('Logs fallback:', err);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'user':
        return CheckCircle2;
      case 'calendar':
        return Calendar;
      case 'expense':
        return Receipt;
      case 'ai':
        return Sparkles;
      default:
        return Server;
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText size={20} strokeWidth={1.75} className="text-slate-800" />
            System Activity & Audit Logs
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time security events, user operations, and scheduler performance audits.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors duration-150 ease-out"
        >
          <RefreshCw size={14} strokeWidth={1.75} className="text-slate-500" />
          Refresh Logs
        </button>
      </div>

      {/* Rule 4: One surface per section; separate items inside it with 1 px dividers */}
      <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
        {logs.map((log) => {
          const Icon = getIcon(log.iconType);
          return (
            <div
              key={log.id}
              className="flex items-start justify-between p-4 hover:bg-slate-50/70 transition-colors duration-150 ease-out gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 flex-shrink-0 mt-0.5">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {log.title}
                  </h4>
                  <p className="text-2xs text-slate-500 mt-0.5">
                    {log.description}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <div className="text-xs font-semibold text-slate-800">
                  {log.time}
                </div>
                <div className="text-3xs text-slate-400">
                  {log.timestamp}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
