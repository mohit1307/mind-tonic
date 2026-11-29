import { useState } from 'react';
import {
  User,
  Clock,
  Shield,
  Save,
  CheckCircle2,
  AlertCircle,
  Moon,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Settings() {
  const { user, updateProfile, changePassword } = useAuth();

  const [activeTab, setActiveTab] = useState('routine');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saving, setSaving] = useState(false);

  // Profile & Routine Form State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    timezone: user?.preferences?.timezone || 'Asia/Kolkata',
    workingHoursStart: user?.preferences?.workingHoursStart || '09:00',
    workingHoursEnd: user?.preferences?.workingHoursEnd || '22:00',
    breakDuration: user?.preferences?.breakDuration || 15,
    sleepStart: user?.preferences?.sleepStart || '23:00',
    sleepEnd: user?.preferences?.sleepEnd || '07:00',
    notificationsEnabled: user?.preferences?.notificationsEnabled ?? true,
  });

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfileForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileSuccess('');
    setProfileError('');

    try {
      await updateProfile({
        name: profileForm.name,
        preferences: {
          timezone: profileForm.timezone,
          workingHoursStart: profileForm.workingHoursStart,
          workingHoursEnd: profileForm.workingHoursEnd,
          breakDuration: Number(profileForm.breakDuration),
          sleepStart: profileForm.sleepStart,
          sleepEnd: profileForm.sleepEnd,
          notificationsEnabled: profileForm.notificationsEnabled,
        },
      });
      setProfileSuccess('Settings and routine preferences updated successfully.');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      setProfileError(err.message || 'Failed to update preferences');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      return;
    }

    setSaving(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess('Password changed successfully.');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Account & Routine Settings
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure your personal working hours, sleep windows, and security preferences.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('routine')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ease-out ${
            activeTab === 'routine'
              ? 'bg-[#0f172a] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Clock size={14} strokeWidth={1.75} />
          Routine & Work Hours
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ease-out ${
            activeTab === 'profile'
              ? 'bg-[#0f172a] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <User size={14} strokeWidth={1.75} />
          Profile
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ease-out ${
            activeTab === 'security'
              ? 'bg-[#0f172a] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Shield size={14} strokeWidth={1.75} />
          Security
        </button>
      </div>

      {/* Tab: Routine & Timetable Preferences */}
      {activeTab === 'routine' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {profileSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} strokeWidth={1.75} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={16} strokeWidth={1.75} />
              <span>{profileError}</span>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Clock size={16} strokeWidth={1.75} className="text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">Working & Active Hours</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                The AI Timetable Generator schedules flexible study and work sessions inside these working boundaries.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <Input
                label="Working Hours Start"
                type="time"
                name="workingHoursStart"
                value={profileForm.workingHoursStart}
                onChange={handleProfileChange}
              />
              <Input
                label="Working Hours End"
                type="time"
                name="workingHoursEnd"
                value={profileForm.workingHoursEnd}
                onChange={handleProfileChange}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Moon size={16} strokeWidth={1.75} className="text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">Sleep Window & Breaks</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Define when you sleep and the minimum buffer period between consecutive sessions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <Input
                label="Sleep Bedtime"
                type="time"
                name="sleepStart"
                value={profileForm.sleepStart}
                onChange={handleProfileChange}
              />
              <Input
                label="Wakeup Time"
                type="time"
                name="sleepEnd"
                value={profileForm.sleepEnd}
                onChange={handleProfileChange}
              />
              <Input
                label="Break Duration (min)"
                type="number"
                min="5"
                max="60"
                name="breakDuration"
                value={profileForm.breakDuration}
                onChange={handleProfileChange}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} icon={Save}>
            {saving ? 'Saving...' : 'Save Routine Preferences'}
          </Button>
        </form>
      )}

      {/* Tab: Profile */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {profileSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} strokeWidth={1.75} />
              <span>{profileSuccess}</span>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <User size={16} strokeWidth={1.75} className="text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">Personal Details</h3>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <Input
                label="Full Name"
                name="name"
                value={profileForm.name}
                onChange={handleProfileChange}
              />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-500 cursor-not-allowed"
                />
                <span className="text-2xs text-slate-400">Email address is managed by your account administrator.</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Timezone</label>
                <select
                  name="timezone"
                  value={profileForm.timezone}
                  onChange={handleProfileChange}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+5:30)</option>
                  <option value="UTC">UTC (GMT)</option>
                  <option value="America/New_York">America/New York (EST - UTC-5)</option>
                  <option value="America/Los_Angeles">America/Los Angeles (PST - UTC-8)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                </select>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={saving} icon={Save}>
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </form>
      )}

      {/* Tab: Security */}
      {activeTab === 'security' && (
        <form onSubmit={handleSavePassword} className="space-y-6">
          {passwordSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={16} strokeWidth={1.75} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={16} strokeWidth={1.75} />
              <span>{passwordError}</span>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Shield size={16} strokeWidth={1.75} className="text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">Update Password</h3>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <Input
                label="Current Password"
                type="password"
                name="currentPassword"
                required
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
              />

              <Input
                label="New Password"
                type="password"
                name="newPassword"
                required
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
              />

              <Input
                label="Confirm New Password"
                type="password"
                name="confirmPassword"
                required
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} icon={Shield}>
            {saving ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      )}
    </div>
  );
}
