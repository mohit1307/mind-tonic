import { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Database,
  Save,
  CheckCircle2,
} from 'lucide-react';
import adminService from '../../services/adminService';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    registrationOpen: true,
    aiAssistantEnabled: true,
    maxDailyTasksPerUser: 50,
    backupSchedule: 'Daily at 02:00 AM',
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        setError('');
        const res = await adminService.getSettings();
        if (res?.settings) {
          setSettings(res.settings);
        }
      } catch (err) {
        setError(err.message || 'Failed to load platform configuration.');
      }
    }
    loadSettings();
  }, []);

  const handleToggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await adminService.updateSettings(settings);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save platform settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings size={20} strokeWidth={1.75} className="text-slate-800" />
            Website & Platform Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure system-wide toggles, access rules, database sync, and AI parameters.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-xs font-semibold text-white transition-colors duration-150 ease-out disabled:opacity-50"
        >
          <Save size={16} strokeWidth={1.75} />
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {error}
        </div>
      )}

      {savedSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 size={16} strokeWidth={1.75} />
          Platform configuration updated successfully.
        </div>
      )}

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Access Control & Operations */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Shield size={16} strokeWidth={1.75} className="text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Access Control & Operations
            </h3>
          </div>

          {/* Rule 4: One surface per section; separate items with 1px dividers */}
          <div className="divide-y divide-slate-100">
            {/* Maintenance Mode */}
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Maintenance Mode</h4>
                <p className="text-2xs text-slate-500 mt-0.5">
                  Temporarily lock non-admin user access for platform updates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('maintenanceMode')}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-150 ease-out ${
                  settings.maintenanceMode ? 'bg-[#0f172a]' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-150 ease-out ${
                    settings.maintenanceMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Registration Open */}
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Student Sign-Ups Open</h4>
                <p className="text-2xs text-slate-500 mt-0.5">
                  Allow new students to register accounts through Supabase Auth.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('registrationOpen')}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-150 ease-out ${
                  settings.registrationOpen ? 'bg-[#0f172a]' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-150 ease-out ${
                    settings.registrationOpen ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* AI Assistant Enabled */}
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-slate-900">AI Assistant Engine</h4>
                <p className="text-2xs text-slate-500 mt-0.5">
                  Enable natural language timetable adaptation and Gemini chat assistance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('aiAssistantEnabled')}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-150 ease-out ${
                  settings.aiAssistantEnabled ? 'bg-[#0f172a]' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-150 ease-out ${
                    settings.aiAssistantEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: Database & Infrastructure */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Database size={16} strokeWidth={1.75} className="text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Database & Infrastructure
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="p-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Database Engine</span>
                <p className="text-2xs text-slate-500 mt-0.5">
                  14 relational tables with RLS and foreign key cascade rules active.
                </p>
              </div>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex-shrink-0">
                Supabase PostgreSQL 15
              </span>
            </div>

            <div className="p-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Authentication</span>
                <p className="text-2xs text-slate-500 mt-0.5">
                  Cryptographic signature verification on incoming Bearer headers.
                </p>
              </div>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex-shrink-0">
                Supabase Auth JWT
              </span>
            </div>

            <div className="p-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Background Cron Daemons</span>
                <p className="text-2xs text-slate-500 mt-0.5">
                  Task Reminders (*/15m), Habit Streaks (20:00), College Fee Dues (09:00).
                </p>
              </div>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex-shrink-0">
                3 Active Daemons
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
