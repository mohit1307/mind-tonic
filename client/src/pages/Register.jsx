import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, Brain, AlertCircle, CheckCircle2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Register() {
  const navigate = useNavigate();
  const { register, resendConfirmation } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [resendMsg, setResendMsg] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      if (result.requiresEmailConfirmation) {
        setConfirmationEmail(formData.email.trim().toLowerCase());
      } else {
        navigate(result.user?.role === 'admin' ? '/admin' : '/app/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!confirmationEmail) return;
    setLoading(true);
    setResendMsg('');
    setError('');
    try {
      const res = await resendConfirmation(confirmationEmail);
      setResendMsg(res.message);
    } catch (err) {
      setError(err.message || 'Failed to resend confirmation email');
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
          {confirmationEmail ? 'Confirm your email address' : 'Create your account'}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {confirmationEmail
            ? 'Verify your email to activate your personal Mind Tonic workspace'
            : 'Start your personalized productivity journey in seconds'}
        </p>
      </div>

      {/* Form Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {confirmationEmail ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 size={22} strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">Verification email sent</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We sent a confirmation link to <span className="font-semibold text-slate-900">{confirmationEmail}</span>. Click the link in your inbox, then sign in.
                </p>
              </div>

              {resendMsg && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  {resendMsg}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <Link to="/login">
                  <Button className="w-full">Go to Sign In</Button>
                </Link>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleResend}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Sending...' : 'Resend Confirmation Email'}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  required
                  placeholder="Alex Morgan"
                  icon={User}
                  value={formData.name}
                  onChange={handleChange}
                />

                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  required
                  placeholder="alex@example.com"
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
                      placeholder="At least 6 characters"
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

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Confirm Password</label>
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      required
                      placeholder="Repeat your password"
                      icon={Lock}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2"
                >
                  {loading ? 'Creating Account...' : 'Get Started'}
                </Button>
              </form>

              <div className="pt-3 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-500">
                  Already have an account?{' '}
                  <Link to="/login" className="text-slate-900 hover:underline font-semibold">
                    Sign in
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
