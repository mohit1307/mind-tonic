import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Brain,
  Shield,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoLogin, resendConfirmation, forgotPassword } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);

  const requestedPath = location.state?.from?.pathname || '/app/dashboard';

  const navigateByRole = (loggedInUser) => {
    if (loggedInUser?.role === 'admin') {
      navigate(requestedPath.startsWith('/admin') ? requestedPath : '/admin', { replace: true });
    } else {
      navigate(requestedPath.startsWith('/admin') ? '/app/dashboard' : requestedPath, { replace: true });
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) {
      setError('');
      setErrorCode('');
    }
    if (infoMessage) setInfoMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    setError('');
    setErrorCode('');
    setInfoMessage('');

    try {
      const loggedInUser = await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigateByRole(loggedInUser);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
      setErrorCode(err.code || '');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = async (role) => {
    setLoading(true);
    setError('');
    setErrorCode('');
    setInfoMessage('');

    try {
      const loggedInUser = await demoLogin(role);
      navigateByRole(loggedInUser);
    } catch (err) {
      setError(err.message || `${role} demo login failed.`);
      setErrorCode(err.code || '');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!formData.email.trim()) {
      setError('Enter your email address above first so we can resend the confirmation link.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await resendConfirmation(formData.email.trim());
      setInfoMessage(res.message);
      setErrorCode('');
    } catch (err) {
      setError(err.message || 'Could not resend confirmation email.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    setError('');
    setInfoMessage('');
    try {
      const res = await forgotPassword(formData.email.trim());
      setInfoMessage(res.message);
    } catch (err) {
      setError(err.message || 'Could not send password recovery email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f8] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Header / Brand */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0f172a] flex items-center justify-center text-white">
            <Brain size={20} strokeWidth={1.75} />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            Mind Tonic
          </span>
        </Link>
        <h2 className="mt-5 text-xl font-bold text-slate-900 tracking-tight">
          {recoveryMode ? 'Reset your password' : 'Welcome back'}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {recoveryMode
            ? 'Enter your email address to receive a password recovery link'
            : 'Sign in to access your intelligent schedule and tasks'}
        </p>
      </div>

      {/* Form Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-5">
          {!recoveryMode && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-700 font-medium flex items-center gap-1.5">
                  <UserCheck size={14} strokeWidth={1.75} className="text-slate-600" />
                  Student Demo
                </span>
                <button
                  type="button"
                  onClick={() => handleDemoAccess('student')}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-md bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-2xs transition-colors duration-150 ease-out flex items-center gap-1 disabled:opacity-50"
                >
                  Enter Student App
                  <ArrowRight size={12} strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-slate-700 font-medium flex items-center gap-1.5">
                  <Shield size={14} strokeWidth={1.75} className="text-slate-600" />
                  Admin Panel Demo
                </span>
                <button
                  type="button"
                  onClick={() => handleDemoAccess('admin')}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-semibold text-2xs transition-colors duration-150 ease-out flex items-center gap-1 disabled:opacity-50"
                >
                  Enter Admin Panel
                  <ArrowRight size={12} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {errorCode === 'EMAIL_NOT_CONFIRMED' && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={loading}
                  className="text-xs font-semibold text-rose-900 underline hover:no-underline ml-6"
                >
                  Resend confirmation email
                </button>
              )}
            </div>
          )}

          {infoMessage && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 size={16} strokeWidth={1.75} className="flex-shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {recoveryMode ? (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                icon={Mail}
                value={formData.email}
                onChange={handleChange}
              />

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Sending Recovery Link...' : 'Send Recovery Link'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setRecoveryMode(false);
                  setError('');
                  setInfoMessage('');
                }}
                className="w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5"
              >
                <ArrowLeft size={14} strokeWidth={1.75} />
                Back to Sign In
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  icon={Mail}
                  value={formData.email}
                  onChange={handleChange}
                />

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMode(true);
                        setError('');
                        setInfoMessage('');
                      }}
                      className="text-2xs font-medium text-slate-500 hover:text-slate-900 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      placeholder="••••••••"
                      icon={Lock}
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors duration-150 ease-out"
                    >
                      {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>

              <div className="pt-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => handleDemoAccess('student')}
                  disabled={loading}
                  className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium transition-colors duration-150 ease-out flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <UserCheck size={14} strokeWidth={1.75} />
                  1-Click Demo Login (Student Account)
                </button>
              </div>

              <div className="text-center pt-1">
                <p className="text-xs text-slate-500">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-slate-900 hover:underline font-semibold">
                    Create one now
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
