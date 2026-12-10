import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { api } from '../../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        devResetToken?: string;
      }>('/auth/forgot-password', { email });

      setSubmitted(true);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
      }
    } catch (err: any) {
      setError(err.message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bcet-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-block">
          <Logo size="lg" />
        </Link>
        <h2 className="mt-6 text-2xl font-extrabold text-bcet-navy tracking-tight">
          Reset Your Password
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-bcet-muted">
          Enter your institutional BCET email address to receive recovery instructions.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl border border-slate-200/90 rounded-3xl sm:px-10">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-bcet-text">Instructions Generated</h3>
              <p className="text-xs text-bcet-muted leading-relaxed">
                If the email address exists in the BCET academic directory, recovery instructions have been
                generated.
              </p>

              {devToken && (
                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-bcet-blue block mb-1">
                    Development Mode Reset Token:
                  </span>
                  <code className="text-xs text-slate-800 bg-white p-2 rounded block font-mono break-all select-all border border-slate-200">
                    {devToken}
                  </code>
                  <Link
                    to={`/reset-password?token=${devToken}`}
                    className="mt-3 block text-center py-2 px-3 bg-bcet-blue text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Proceed with Token to Reset Password &rarr;
                  </Link>
                </div>
              )}

              <div className="pt-4">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-bcet-blue hover:underline inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to login
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institutional Email
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@bcet.edu.in"
                    className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-bcet-blue"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-bcet-navy hover:bg-bcet-hover transition-colors shadow-md disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Send Reset Link'}
              </button>

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="text-xs font-medium text-bcet-blue hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Return to sign in
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
