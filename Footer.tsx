import React from 'react';
import { MapPin, Mail, Phone, ExternalLink } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-bcet-navy text-white pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-700/60">
          {/* Institution Info */}
          <div className="md:col-span-2 space-y-4">
            <Logo light size="lg" />
            <p className="text-slate-300 text-sm max-w-md leading-relaxed mt-3">
              A comprehensive academic automation platform designed to integrate student administration,
              attendance tracking, examinations, and institutional workflows into one unified environment.
            </p>
            <div className="pt-2 text-xs text-bcet-cyan font-medium">
              Bengal College of Engineering and Technology, Durgapur
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase text-slate-200 mb-4">
              Academic Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a href="/login" className="hover:text-bcet-cyan transition-colors">
                  Student Portal
                </a>
              </li>
              <li>
                <a href="/login" className="hover:text-bcet-cyan transition-colors">
                  Faculty Portal
                </a>
              </li>
              <li>
                <a href="/login" className="hover:text-bcet-cyan transition-colors">
                  Administration ERP
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-bcet-cyan transition-colors">
                  System Features
                </a>
              </li>
              <li>
                <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-bcet-cyan transition-colors inline-flex items-center gap-1">
                  API Documentation <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Institutional Contact */}
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase text-slate-200 mb-4">
              Campus Location
            </h4>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-bcet-cyan flex-shrink-0 mt-0.5" />
                <span className="leading-snug">
                  Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India.
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-bcet-cyan flex-shrink-0" />
                <span>+91 (0343) 2533180 / 81 [Office]</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-bcet-cyan flex-shrink-0" />
                <span>support@bcet.edu.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright and legal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>
            &copy; {new Date().getFullYear()} Bengal College of Engineering and Technology (BCET). All rights reserved.
          </p>
          <div className="flex space-x-6">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Use</span>
            <span className="hover:text-slate-300 cursor-pointer">Help & Documentation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
