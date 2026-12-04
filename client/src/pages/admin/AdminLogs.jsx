import { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  CheckCircle2,
  Calendar,
  Receipt,
  Sparkles,
  Server,
  RefreshCw,
  CheckSquare,
  Flame,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import adminService from '../../services/adminService';
import useAuth from '../../hooks/useAuth';
import useAdminRealtime from '../../hooks/useAdminRealtime';

export default function AdminLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = useCallback(async () => {
    try {
      setError('');
      const res = await adminService.getLogs({ limit: 100 });
      setLogs(res?.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to load activity logs from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchLogs();
  }, [fetchLogs]);

  useAdminRealtime(user?.role === 'admin', fetchLogs);

  const getIcon = (type) => {
    switch (type) {
      case 'user':
        return CheckCircle2;
      case 'calendar':
        return Calendar;
      case 'task':
        return CheckSquare;
      case 'habit':
        return Flame;
      case 'learning':
        return BookOpen;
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
            Live audit events from registrations, logins, tasks, schedules, habits, study sessions, and admin actions.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors duration-150 ease-out"
        >
          <RefreshCw size={14} strokeWidth={1.75} className={`text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          Refresh Logs
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle size={15} strokeWidth={1.75} />
            {error}
          </span>
          <button onClick={fetchLogs} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
        {loading && logs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Loading audit trail...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No activity logs recorded yet.
          </div>
        ) : (
          logs.map((log) => {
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
                    <h4 className="text-xs font-bold text-slate-900">{log.title}</h4>
                    <p className="text-2xs text-slate-500 mt-0.5">{log.description}</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-semibold text-slate-800">{log.time}</div>
                  <div className="text-3xs text-slate-400">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : ''}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
