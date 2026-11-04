import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Sparkles, Menu, X, ArrowRight } from 'lucide-react';
import { Button, IconButton } from '../components/ui';

export const PublicLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface-off text-brand-navy">
      {/* Public Header */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="h-10 w-10 rounded-xl bg-brand-royal flex items-center justify-center text-white shadow-md group-hover:bg-brand-blue transition-colors">
              <Sparkles className="h-5 w-5 text-brand-sky" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-brand-navy">
                CampusConnect
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-ice text-brand-royal border border-blue-200">
                Student Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive
                  ? 'text-brand-blue font-semibold'
                  : 'hover:text-brand-navy transition-colors'
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                isActive
                  ? 'text-brand-blue font-semibold'
                  : 'hover:text-brand-navy transition-colors'
              }
            >
              Find Tasks
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                isActive
                  ? 'text-brand-blue font-semibold'
                  : 'hover:text-brand-navy transition-colors'
              }
            >
              Dashboard Demo
            </NavLink>
          </nav>

          {/* Desktop Auth CTAs */}
          <div className="hidden md:flex items-center space-x-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Join as Student / Provider
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden">
            <IconButton
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              icon={mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            />
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-surface-border bg-white px-4 pt-3 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top-2">
            <nav className="flex flex-col space-y-3 text-sm font-medium">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Home
              </Link>
              <Link
                to="/tasks"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Find Tasks
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                Dashboard Demo
              </Link>
            </nav>

            <div className="pt-3 border-t border-surface-border flex flex-col space-y-2.5">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="sm" fullWidth>
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" size="sm" fullWidth>
                  Register
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      {/* Standard Public Footer */}
      <footer className="border-t border-surface-border bg-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-brand-navy">CampusConnect</span>
              <span>• Student Task Marketplace Platform</span>
            </div>
            <div className="flex items-center space-x-6">
              <Link to="/tasks" className="hover:text-brand-blue">
                Browse Marketplace
              </Link>
              <Link to="/login" className="hover:text-brand-blue">
                Sign In
              </Link>
              <Link to="/admin" className="hover:text-brand-blue">
                Admin Portal
              </Link>
            </div>
            <p>© {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
