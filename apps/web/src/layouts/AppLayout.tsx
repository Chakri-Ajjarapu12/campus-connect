import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  LayoutDashboard,
  Search,
  Briefcase,
  FileText,
  DollarSign,
  PlusCircle,
  Bell,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Layers,
  CheckCircle,
} from 'lucide-react';
import { Avatar, Dropdown, IconButton, SearchInput } from '../components/ui';
import { Footer } from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '@campusconnect/shared';

export type UserRoleContext = 'WORK_SEEKER' | 'TASK_PROVIDER';

export const AppLayout: React.FC = () => {
  const { user, logout, selectRole } = useAuth();
  const [role, setRole] = useState<UserRoleContext>(
    (user?.activeRole as UserRoleContext) || 'WORK_SEEKER',
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.activeRole) {
      setRole(user.activeRole as UserRoleContext);
    }
  }, [user?.activeRole]);

  const toggleRole = async () => {
    const nextRole: UserRoleContext = role === 'WORK_SEEKER' ? 'TASK_PROVIDER' : 'WORK_SEEKER';
    setRole(nextRole);
    try {
      await selectRole(nextRole as unknown as UserRole);
    } catch {
      // continue locally if backend call fails
    }
    navigate(nextRole === 'WORK_SEEKER' ? '/dashboard/seeker' : '/dashboard/provider');
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      navigate('/login');
    }
  };

  const seekerNavItems = [
    { label: 'Dashboard', to: '/dashboard/seeker', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Find Tasks', to: '/tasks', icon: <Search className="h-4 w-4" /> },
    {
      label: 'My Applications',
      to: '/seeker/applications',
      icon: <FileText className="h-4 w-4" />,
    },
    { label: 'Assigned Tasks', to: '/seeker/assigned', icon: <Briefcase className="h-4 w-4" /> },
    {
      label: 'Earnings & Payouts',
      to: '/seeker/earnings',
      icon: <DollarSign className="h-4 w-4" />,
    },
  ];

  const providerNavItems = [
    {
      label: 'Dashboard',
      to: '/dashboard/provider',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    { label: 'Post a Task', to: '/tasks/new', icon: <PlusCircle className="h-4 w-4" /> },
    { label: 'My Posted Tasks', to: '/provider/tasks', icon: <Briefcase className="h-4 w-4" /> },
  ];

  const sharedNavItems = [
    { label: 'Notifications', to: '/notifications', icon: <Bell className="h-4 w-4" /> },
    { label: 'My Profile', to: '/profile/me', icon: <User className="h-4 w-4" /> },
    { label: 'Role Switcher', to: '/select-role', icon: <Layers className="h-4 w-4" /> },
  ];

  const currentNavItems = role === 'WORK_SEEKER' ? seekerNavItems : providerNavItems;

  const displayName = user ? `${user.firstName} ${user.lastName}` : 'Alex Rivera';

  const profileMenuItems = [
    {
      id: 'profile',
      label: 'View Profile',
      icon: <User className="h-4 w-4" />,
      onClick: () => navigate('/profile/me'),
    },
    {
      id: 'edit',
      label: 'Edit Profile & Skills',
      icon: <Settings className="h-4 w-4" />,
      onClick: () => navigate('/profile/edit'),
    },
    {
      id: 'switch-role',
      label: `Switch to ${role === 'WORK_SEEKER' ? 'Task Provider' : 'Work Seeker'}`,
      icon: <Layers className="h-4 w-4" />,
      onClick: toggleRole,
    },
    { id: 'divider-1', label: '', divider: true },
    {
      id: 'admin',
      label: 'Admin Portal',
      icon: <Shield className="h-4 w-4" />,
      onClick: () => navigate('/admin'),
    },
    { id: 'divider-2', label: '', divider: true },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="h-4 w-4" />,
      danger: true,
      onClick: handleSignOut,
    },
  ];

  return (
    <div className="min-h-screen flex bg-surface-off text-brand-navy">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-surface-border flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-surface-border flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-brand-royal flex items-center justify-center text-white shadow-sm">
              <Sparkles className="h-4 w-4 text-brand-sky" />
            </div>
            <span className="text-lg font-bold tracking-tight text-brand-navy">CampusConnect</span>
          </Link>
          <div className="lg:hidden">
            <IconButton
              aria-label="Close sidebar"
              icon={<X className="h-4 w-4" />}
              size="sm"
              onClick={() => setSidebarOpen(false)}
            />
          </div>
        </div>

        {/* Active Workspace / Role Banner */}
        <div className="p-3.5 m-3 rounded-xl bg-slate-50 border border-surface-border">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5 text-left">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                Active Workspace
              </span>
              <p className="text-xs font-bold text-brand-navy">
                {role === 'WORK_SEEKER' ? 'Work Seeker' : 'Task Provider'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleRole}
              title="Toggle role workspace"
              className="text-xs font-semibold px-2 py-1 rounded-md bg-brand-ice text-brand-royal border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              Switch
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6 text-left">
          {/* Main Role Section */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {role === 'WORK_SEEKER' ? 'Student Workspace' : 'Provider Workspace'}
            </span>
            <nav className="mt-1 space-y-1">
              {currentNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-ice text-brand-blue font-semibold border border-blue-100'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy'
                    }`
                  }
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Shared Platform Workflows */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              General
            </span>
            <nav className="mt-1 space-y-1">
              {sharedNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-ice text-brand-blue font-semibold border border-blue-100'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy'
                    }`
                  }
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer — Verification Indicator */}
        <div className="p-3 border-t border-surface-border bg-slate-50/50">
          <div className="flex items-center space-x-2.5 text-left">
            <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-brand-navy truncate">
                {user?.universityName || 'Stanford University'}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium truncate">
                {user?.isEmailVerified ? 'Campus Verified' : 'Unverified Email'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area with Topbar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-surface-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            {/* Mobile Menu Button */}
            <div className="lg:hidden">
              <IconButton
                aria-label="Open sidebar"
                icon={<Menu className="h-5 w-5" />}
                size="sm"
                onClick={() => setSidebarOpen(true)}
              />
            </div>

            {/* Quick Search visual input */}
            <div className="hidden sm:block w-64 md:w-80">
              <SearchInput placeholder="Search tasks, skills, listings..." size="sm" />
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center space-x-3">
            {/* Quick Role Toggle Pill */}
            <button
              type="button"
              onClick={toggleRole}
              className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors border border-slate-200 cursor-pointer"
            >
              <span>Mode:</span>
              <span className="font-bold text-brand-blue">
                {role === 'WORK_SEEKER' ? 'Student Seeker' : 'Task Provider'}
              </span>
              <ChevronRight className="h-3 w-3 text-slate-400" />
            </button>

            {/* Notification Bell */}
            <Link to="/notifications" className="relative">
              <IconButton
                aria-label="Notifications"
                icon={<Bell className="h-4 w-4" />}
                size="sm"
                variant="outline"
              />
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-blue opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-blue" />
              </span>
            </Link>

            {/* User Avatar Menu */}
            <Dropdown
              trigger={
                <div className="flex items-center space-x-2 pl-1 cursor-pointer">
                  <Avatar name={displayName} size="sm" status="online" />
                  <span className="hidden xl:inline-block text-xs font-semibold text-brand-navy">
                    {displayName}
                  </span>
                </div>
              }
              items={profileMenuItems}
            />
          </div>
        </header>

        {/* Primary Page Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Global Footer */}
        <Footer variant="light" className="w-full mt-auto" />
      </div>
    </div>
  );
};
