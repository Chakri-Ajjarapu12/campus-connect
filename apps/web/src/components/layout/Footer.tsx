import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ExternalLink } from 'lucide-react';

export interface FooterProps {
  variant?: 'light' | 'dark' | 'navy';
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className={`border-t border-[#314875] bg-[#142B5C] text-[#FFFFFF] py-8 sm:py-10 mt-auto transition-colors ${className}`}
      data-testid="global-footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#314875]">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center space-x-2.5 group">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white shadow-sm bg-brand-royal group-hover:bg-brand-blue transition-colors duration-150">
                <Sparkles className="h-4 w-4 text-brand-sky" />
              </div>
              <span className="text-base font-bold tracking-tight text-[#FFFFFF]">
                CampusConnect
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-[#C7D5EE] max-w-sm leading-relaxed">
              Connecting students with flexible opportunities.
            </p>
            <p className="text-xs text-[#C7D5EE] leading-relaxed">
              Campus-focused student talent marketplace backed by double-entry ledger reservations.
            </p>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFFFFF] mb-3.5">
              Platform
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/tasks"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Find Tasks
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/help"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Help Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Governance */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFFFFF] mb-3.5">
              Legal & Trust
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  to="/privacy"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/cookies"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] transition-colors duration-150"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-[#DCE7F8] hover:text-[#60A5FA] inline-flex items-center space-x-1 transition-colors duration-150"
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
          <p className="text-[#AFC1DF]">© {currentYear} CampusConnect. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#1e3870] text-[#C7D5EE] border border-[#314875]">
              Student Task Marketplace
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
