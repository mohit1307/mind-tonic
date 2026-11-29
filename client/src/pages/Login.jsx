import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Brain, Shield, UserCheck, AlertCircle, ArrowRight } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/app/dashboard';

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormData({
      email: 'demo@mindtonic.ai',
      password: 'demopassword123',
    });
    setLoading(true);
    setError('');

    try {
      await login({
        email: 'demo@mindtonic.ai',
        password: 'demopassword123',
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    setFormData({
      email: 'admin@mindtonic.ai',
      password: 'adminpassword123',
    });
    setLoading(true);
    setError('');

    try {
      await login({
        email: 'admin@mindtonic.ai',
        password: 'adminpassword123',
      });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Admin login failed');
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
          Welcome back
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Sign in to access your intelligent schedule and tasks
        </p>
      </div>

      {/* Form Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-5">
          {/* 1-Click Demo & Admin Access - Rule 4: single surface separated with 1px border */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-700 font-medium flex items-center gap-1.5">
                <UserCheck size={14} strokeWidth={1.75} className="text-slate-600" />
                Student Demo
              </span>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="px-2.5 py-1 rounded-md bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-2xs transition-colors duration-150 ease-out flex items-center gap-1"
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
                onClick={handleAdminLogin}
                disabled={loading}
                className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-semibold text-2xs transition-colors duration-150 ease-out flex items-center gap-1"
              >
                Enter Admin Panel
                <ArrowRight size={12} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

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

          {/* Quick Demo Login Button */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium transition-colors duration-150 ease-out flex items-center justify-center gap-1.5"
            >
              <UserCheck size={14} strokeWidth={1.75} />
              1-Click Demo Login (demo@mindtonic.ai)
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
        </div>
      </div>
    </div>
  );
}
