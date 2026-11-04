import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  CheckSquare,
  AlertTriangle,
  ArrowLeft,
  LayoutDashboard,
  Menu,
  X,
  Activity,
} from 'lucide-react';
import { Badge, IconButton } from '../components/ui';
import { Footer } from '../components/layout/Footer';

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'healthy' | 'offline'>('checking');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data?.status === 'healthy') {
          setApiStatus('healthy');
        } else {
          setApiStatus('offline');
        }
      })
      .catch(() => setApiStatus('offline'));
  }, []);

  const adminNav = [
    { label: 'Admin Dashboard', to: '/admin', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'User Management', to: '/admin/users', icon: <Users className="h-4 w-4" /> },
    { label: 'Task Moderation', to: '/admin/tasks', icon: <CheckSquare className="h-4 w-4" /> },
    {
      label: 'Reports & Disputes',
      to: '/admin/disputes',
      icon: <AlertTriangle className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-100">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Admin Header */}
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-lg bg-rose-600 flex items-center justify-center text-white shadow-sm">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white">CampusConnect</span>
              <p className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">
                Admin Portal
              </p>
            </div>
          </div>
          <div className="lg:hidden">
            <IconButton
              aria-label="Close admin menu"
              icon={<X className="h-4 w-4 text-slate-300" />}
              size="sm"
              onClick={() => setSidebarOpen(false)}
            />
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-left">
          <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-slate-500">
            Platform Governance
          </span>
          <nav className="mt-2 space-y-1">
            {adminNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-rose-500/10 text-rose-400 font-semibold border border-rose-500/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Return to Marketplace Footer */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Marketplace</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-900">
        {/* Topbar */}
        <header className="h-16 border-b border-slate-800 bg-slate-950 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <div className="lg:hidden">
              <IconButton
                aria-label="Open admin navigation"
                icon={<Menu className="h-5 w-5 text-slate-300" />}
                size="sm"
                onClick={() => setSidebarOpen(true)}
              />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 hidden sm:inline">
              Administrative Operations & Governance
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {/* System Health Badge */}
            <div className="flex items-center space-x-2 text-xs font-medium px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-slate-300">API Gateway:</span>
              {apiStatus === 'checking' && <span className="text-amber-400">Probing...</span>}
              {apiStatus === 'healthy' && (
                <span className="text-emerald-400 font-bold">Live (200 OK)</span>
              )}
              {apiStatus === 'offline' && (
                <span className="text-rose-400 font-bold">Local Mode</span>
              )}
            </div>

            <Badge variant="danger" size="sm">
              Role: Admin
            </Badge>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto text-slate-100">
          <Outlet />
        </main>

        {/* Global Footer */}
        <Footer variant="dark" className="w-full mt-auto" />
      </div>
    </div>
  );
};
