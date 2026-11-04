import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ExternalLink } from 'lucide-react';

export interface FooterProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ variant = 'light', className = '' }) => {
  const isDark = variant === 'dark';
  const currentYear = new Date().getFullYear();

  const containerBg = isDark
    ? 'bg-slate-950 text-slate-100 border-slate-800'
    : 'bg-white text-brand-navy border-surface-border';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const headingText = isDark ? 'text-slate-200' : 'text-brand-navy';
  const linkText = isDark
    ? 'text-slate-400 hover:text-white'
    : 'text-slate-600 hover:text-brand-blue';
  const bottomBorder = isDark ? 'border-slate-800/80' : 'border-slate-100';

  return (
    <footer
      className={`border-t ${containerBg} py-8 sm:py-10 mt-auto transition-colors ${className}`}
      data-testid="global-footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b ${bottomBorder}`}>
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center space-x-2.5 group">
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center text-white shadow-sm transition-colors ${
                  isDark ? 'bg-rose-600' : 'bg-brand-royal group-hover:bg-brand-blue'
                }`}
              >
                <Sparkles className="h-4 w-4 text-brand-sky" />
              </div>
              <span className="text-base font-bold tracking-tight">CampusConnect</span>
            </Link>
            <p className={`text-xs sm:text-sm ${mutedText} max-w-sm leading-relaxed`}>
              Connecting students with flexible opportunities.
            </p>
            <p className={`text-xs ${mutedText}`}>
              Campus-focused student talent marketplace backed by double-entry ledger reservations.
            </p>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider ${headingText} mb-3.5`}>
              Platform
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/" className={`${linkText} transition-colors`}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/tasks" className={`${linkText} transition-colors`}>
                  Find Tasks
                </Link>
              </li>
              <li>
                <Link to="/about" className={`${linkText} transition-colors`}>
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className={`${linkText} transition-colors`}>
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/help" className={`${linkText} transition-colors`}>
                  Help Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Governance */}
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider ${headingText} mb-3.5`}>
              Legal & Trust
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/privacy" className={`${linkText} transition-colors`}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={`${linkText} transition-colors`}>
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/cookies" className={`${linkText} transition-colors`}>
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className={`${linkText} inline-flex items-center space-x-1 transition-colors`}
                >
                  <span>Admin Portal</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className={mutedText}>© {currentYear} CampusConnect. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Student Task Marketplace
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
