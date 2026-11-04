import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle, Clock, DollarSign, FileText, Check, Trash2 } from 'lucide-react';
import { PageHeader, Button, Card, CardContent, EmptyState } from '../components/ui';

interface NotificationItem {
  id: string;
  type: 'TASK' | 'APPLICATION' | 'PAYMENT' | 'SYSTEM';
  title: string;
  message: string;
  time: string;
  unread: boolean;
  link?: string;
}

export const NotificationsPage: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'TASKS' | 'PAYMENTS'>('ALL');
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      type: 'PAYMENT',
      title: 'Payment Disbursed to Available Balance',
      message:
        'Escrow payment of $120.00 for "Python Web Scraper for Research Lab" has been released to your available balance.',
      time: '2 hours ago',
      unread: true,
      link: '/seeker/earnings',
    },
    {
      id: 'notif-2',
      type: 'APPLICATION',
      title: 'Application Shortlisted',
      message:
        'Professor Chen shortlisted your proposal for "Bioinformatics Data Pipeline Refactor".',
      time: 'Yesterday',
      unread: true,
      link: '/seeker/applications',
    },
    {
      id: 'notif-3',
      type: 'TASK',
      title: 'Deliverable Approved',
      message: 'Your deliverable for "Campus Event Flyer Design" was reviewed and approved.',
      time: '3 days ago',
      unread: false,
      link: '/seeker/assigned',
    },
    {
      id: 'notif-4',
      type: 'SYSTEM',
      title: 'Student ID Verification Approved',
      message:
        'Your institutional student identity badge has been verified for the current academic term.',
      time: '1 week ago',
      unread: false,
      link: '/profile/me',
    },
  ]);

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return n.unread;
    if (filter === 'TASKS') return n.type === 'TASK';
    if (filter === 'PAYMENTS') return n.type === 'PAYMENT';
    return true;
  });

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      <PageHeader
        title="Platform Notifications Hub"
        description="Chronological stream of task milestones, proposal status changes, and double-entry escrow settlements."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Notifications', current: true },
        ]}
        actions={
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={markAllRead}
              leftIcon={<Check className="h-4 w-4" />}
            >
              Mark All as Read
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Clear
            </Button>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-surface-border pb-3 text-xs sm:text-sm font-semibold">
        {(
          [
            { key: 'ALL', label: 'All Notifications' },
            { key: 'UNREAD', label: 'Unread' },
            { key: 'TASKS', label: 'Tasks & Milestones' },
            { key: 'PAYMENTS', label: 'Payouts & Escrow' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              filter === tab.key
                ? 'bg-brand-ice text-brand-blue font-bold border border-blue-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={<Bell className="h-10 w-10 text-slate-400" />}
              title="No Notifications Found"
              description="You have no notifications matching this filter at the moment."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className={`transition-colors ${item.unread ? 'border-brand-sky/60 bg-blue-50/20' : 'bg-white'}`}
            >
              <CardContent className="p-4 sm:p-5 flex items-start space-x-4">
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    item.type === 'PAYMENT'
                      ? 'bg-emerald-100 text-emerald-600'
                      : item.type === 'APPLICATION'
                        ? 'bg-brand-ice text-brand-blue'
                        : item.type === 'TASK'
                          ? 'bg-amber-100 text-amber-600'
                          : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.type === 'PAYMENT' && <DollarSign className="h-5 w-5" />}
                  {item.type === 'APPLICATION' && <FileText className="h-5 w-5" />}
                  {item.type === 'TASK' && <Clock className="h-5 w-5" />}
                  {item.type === 'SYSTEM' && <CheckCircle className="h-5 w-5" />}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-brand-navy truncate">{item.title}</h4>
                    <span className="text-[11px] text-slate-400 shrink-0 ml-2">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>

                  {item.link && (
                    <div className="pt-2">
                      <Link
                        to={item.link}
                        className="text-xs font-semibold text-brand-blue hover:text-brand-navy inline-flex items-center space-x-1"
                      >
                        <span>View details &rarr;</span>
                      </Link>
                    </div>
                  )}
                </div>

                {item.unread && (
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-blue shrink-0 mt-1" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
