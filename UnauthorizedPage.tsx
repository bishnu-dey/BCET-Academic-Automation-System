import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UnauthorizedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'FACULTY') return '/faculty/dashboard';
    return '/student/dashboard';
  };

  return (
    <div className="min-h-screen bg-bcet-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-200 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-bcet-navy tracking-tight">403 - Access Denied</h2>
        <p className="text-xs sm:text-sm text-bcet-muted leading-relaxed">
          You do not have administrative or authorization privileges to access this academic area. All unauthorized
          attempts are logged in the BCET institutional audit registry.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(getDashboardPath())}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-bcet-navy text-white text-xs font-semibold hover:bg-bcet-hover transition-colors"
          >
            <Home className="w-4 h-4" />
            Return to My Dashboard
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Public Homepage
          </Link>
        </div>
      </div>
    </div>
  );
};
