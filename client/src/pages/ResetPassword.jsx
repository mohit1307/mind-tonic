import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Brain, AlertCircle, CheckCircle2 } from 'lucide-react';
import authService from '../services/authService';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.updateRecoveryPassword(newPassword);
      setSuccess(res.message || 'Password updated successfully. Redirecting to sign in...');
      setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setError(err.message || 'Failed to update password. Please request a fresh recovery link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f8] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0f172a] flex items-center justify-center text-white">
            <Brain size={20} strokeWidth={1.75} />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">Mind Tonic</span>
        </Link>
        <h2 className="mt-5 text-xl font-bold text-slate-900 tracking-tight">
          Set a new password
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Choose a strong password for your Mind Tonic account
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 size={16} strokeWidth={1.75} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              required
              placeholder="At least 6 characters"
              icon={Lock}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <Input
              label="Confirm New Password"
              type="password"
              required
              placeholder="Repeat your new password"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Updating Password...' : 'Update Password'}
            </Button>
          </form>

          <div className="pt-2 text-center">
            <Link to="/login" className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
