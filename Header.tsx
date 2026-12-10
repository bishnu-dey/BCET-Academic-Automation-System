import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, ChevronRight } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'FACULTY') return '/faculty/dashboard';
    return '/student/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & College Identification */}
          <Link to="/" className="flex items-center gap-3">
            <Logo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-bcet-muted">
            <Link to="/" className="text-bcet-navy font-semibold hover:text-bcet-blue transition-colors">
              Home
            </Link>
            <a href="#about" className="hover:text-bcet-blue transition-colors">
              About the System
            </a>
            <a href="#features" className="hover:text-bcet-blue transition-colors">
              Features
            </a>
            <a href="#portals" className="hover:text-bcet-blue transition-colors">
              Portals
            </a>
            <a href="#contact" className="hover:text-bcet-blue transition-colors">
              Contact
            </a>
          </nav>

          {/* Action Button */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <button
                onClick={() => navigate(getDashboardPath())}
                className="inline-flex items-center gap-2 bg-bcet-navy hover:bg-bcet-hover text-white px-5 py-2.5 rounded-xl font-medium text-sm shadow-sm transition-all duration-150 hover:shadow"
              >
                Go to Dashboard
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-bcet-blue hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm shadow-sm transition-all duration-150 hover:shadow"
              >
                <LogIn className="w-4 h-4" />
                Portal Login
              </Link>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-bcet-navy p-2 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-bcet-navy rounded-lg hover:bg-slate-50"
          >
            Home
          </Link>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-bcet-muted rounded-lg hover:bg-slate-50"
          >
            About the System
          </a>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-bcet-muted rounded-lg hover:bg-slate-50"
          >
            Features
          </a>
          <a
            href="#portals"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-bcet-muted rounded-lg hover:bg-slate-50"
          >
            User Portals
          </a>
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-medium text-bcet-muted rounded-lg hover:bg-slate-50"
          >
            Contact
          </a>
          <div className="pt-2 border-t border-slate-100">
            <Link
              to={getDashboardPath()}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 bg-bcet-navy text-white px-4 py-3 rounded-xl font-medium text-sm"
            >
              <LogIn className="w-4 h-4" />
              {user ? 'Open Dashboard' : 'Sign in to Portal'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
