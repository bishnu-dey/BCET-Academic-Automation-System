import React, { useState } from 'react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Lock, Mail, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isExpired = searchParams.get('expired') === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        token: string;
        user: any;
      }>('/auth/login', {
        identifier,
        password,
      });

      if (res.success && res.token) {
        login(res.token, res.user);

        // Redirect according to user role
        if (res.user.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else if (res.user.role === 'FACULTY') {
          navigate('/faculty/dashboard', { replace: true });
        } else {
          navigate('/student/dashboard', { replace: true });
        }
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for evaluation & demo testing
  const quickFill = (userType: 'ADMIN' | 'FACULTY' | 'STUDENT') => {
    setError(null);
    if (userType === 'ADMIN') {
      setIdentifier('admin@bcet.edu.in');
      setPassword('Admin@123');
    } else if (userType === 'FACULTY') {
      setIdentifier('subhash.dey@bcet.edu.in');
      setPassword('Faculty@123');
    } else {
      setIdentifier('rahul.verma@bcet.edu.in');
      setPassword('Student@123');
    }
  };

  return (
    <div className="min-h-screen bg-bcet-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-bcet-cyan/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-bcet-blue/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <Link to="/" className="inline-block transition-transform hover:scale-105">
          <Logo size="lg" />
        </Link>
        <h2 className="mt-6 text-2xl sm:text-3xl font-extrabold text-bcet-navy tracking-tight">
          Institutional Portal Login
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-bcet-muted">
          Bengal College of Engineering and Technology, Durgapur
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-6 shadow-xl border border-slate-200/90 rounded-3xl sm:px-10">
          {/* Session expired alert */}
          {isExpired && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Your session has expired. Please sign in again.</span>
            </div>
          )}

          {/* Error alert */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Institutional Email or Username
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. rahul.verma@bcet.edu.in"
                  className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-bcet-blue focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-bcet-blue hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-bcet-blue focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-bcet-blue rounded border-slate-300 focus:ring-bcet-blue"
                />
                <span className="text-xs text-slate-600">Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-bcet-navy hover:bg-bcet-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bcet-navy transition-all disabled:opacity-50"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign in to Portal
                </>
              )}
            </button>
          </form>

          {/* Demo Credentials Quick Fill Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-white px-2">
                Quick-Fill Demo Accounts
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <button
                type="button"
                onClick={() => quickFill('ADMIN')}
                className="py-2 px-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Admin Demo
              </button>
              <button
                type="button"
                onClick={() => quickFill('FACULTY')}
                className="py-2 px-2 text-xs font-semibold rounded-lg bg-blue-50 text-bcet-blue hover:bg-blue-100 transition-colors"
              >
                Faculty Demo
              </button>
              <button
                type="button"
                onClick={() => quickFill('STUDENT')}
                className="py-2 px-2 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                Student Demo
              </button>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              Pre-seeded institutional accounts for evaluation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
