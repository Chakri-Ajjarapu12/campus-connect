import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { ApplicationDTO, ApplicationStatus } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Card,
  CardContent,
  Badge,
  EmptyState,
  ErrorState,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const MyApplicationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [applications, setApplications] = useState<ApplicationDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await marketplaceService.getMyApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load your submitted applications';
      setError(msg);
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const statusTabs = [
    { id: 'ALL', label: 'All Applications' },
    { id: 'PENDING', label: 'Pending Review' },
    { id: 'SHORTLISTED', label: 'Shortlisted' },
    { id: 'ACCEPTED', label: 'Accepted' },
    { id: 'REJECTED', label: 'Rejected' },
  ];

  const safeApps = Array.isArray(applications) ? applications : [];

  const filteredApplications = safeApps.filter((app) => {
    if (activeTab === 'ALL') return true;
    return app.status === activeTab;
  });

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case ApplicationStatus.PENDING:
        return (
          <Badge variant="warning" size="sm" dot>
            Pending Review
          </Badge>
        );
      case ApplicationStatus.SHORTLISTED:
        return (
          <Badge variant="primary" size="sm" dot>
            Shortlisted
          </Badge>
        );
      case ApplicationStatus.ACCEPTED:
        return (
          <Badge variant="success" size="sm" dot>
            Accepted
          </Badge>
        );
      case ApplicationStatus.REJECTED:
        return (
          <Badge variant="danger" size="sm">
            Rejected
          </Badge>
        );
      case ApplicationStatus.WITHDRAWN:
        return (
          <Badge variant="neutral" size="sm">
            Withdrawn
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" size="sm">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="My Task Applications"
        description="Track submitted task proposals, interview shortlists, and accepted work assignments."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'My Applications', current: true },
        ]}
        action={
          <Link to="/tasks">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Find More Tasks
            </Button>
          </Link>
        }
      />

      {/* Status Filter Tabs */}
      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto">
        {statusTabs.map((tab) => {
          const count =
            tab.id === 'ALL' ? safeApps.length : safeApps.filter((a) => a.status === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-semibold transition-colors cursor-pointer border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'border-brand-blue text-brand-blue'
                  : 'border-transparent text-slate-500 hover:text-brand-navy'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === tab.id
                    ? 'bg-brand-ice text-brand-blue'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center shadow-subtle flex flex-col items-center justify-center space-y-3">
          <Spinner size="lg" />
          <p className="text-sm font-medium text-slate-600">Loading your applications...</p>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <ErrorState
          title="Error Loading Applications"
          message={error}
          onRetry={fetchApplications}
        />
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredApplications.length === 0 && (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={<FileText className="h-8 w-8 text-brand-blue" />}
              title={
                activeTab === 'ALL'
                  ? 'No Applications Yet'
                  : `No ${activeTab.toLowerCase()} applications`
              }
              description="You do not have any active applications matching the selected filter. Browse available campus gigs and submit proposals to begin earning."
              action={
                <Link to="/tasks" className="mt-2 inline-block">
                  <Button variant="primary" size="sm">
                    Browse Open Tasks
                  </Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      )}

      {/* Applications List */}
      {!isLoading && !error && filteredApplications.length > 0 && (
        <div className="space-y-4">
          {filteredApplications.map((app) => (
            <Card
              key={app.id}
              className="border-surface-border shadow-subtle hover:border-slate-300 transition-colors"
            >
              <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(app.status)}
                    <span className="text-xs text-slate-400">
                      Applied {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-brand-navy">
                    <Link
                      to={`/tasks/${app.taskId}`}
                      className="hover:text-brand-blue transition-colors"
                    >
                      {app.task?.title || `Task #${app.taskId.slice(0, 8)}`}
                    </Link>
                  </h3>
                  {app.coverNote && (
                    <p className="text-xs text-slate-600 line-clamp-2 max-w-2xl">
                      "{app.coverNote}"
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center font-semibold text-brand-navy">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600 -mr-0.5" />
                      Proposed: ${(app.proposedRate || app.task?.budget || 0).toFixed(2)}
                    </span>
                    {app.estimatedDays && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {app.estimatedDays} day delivery
                      </span>
                    )}
                  </div>
                </div>

                <div className="self-end sm:self-center shrink-0">
                  {app.status === ApplicationStatus.ACCEPTED ? (
                    <Link to="/seeker/assigned">
                      <Button
                        variant="primary"
                        size="sm"
                        rightIcon={<CheckCircle className="h-4 w-4" />}
                      >
                        View Active Assignment
                      </Button>
                    </Link>
                  ) : (
                    <Link to={`/tasks/${app.taskId}`}>
                      <Button variant="outline" size="sm">
                        View Task Details
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
