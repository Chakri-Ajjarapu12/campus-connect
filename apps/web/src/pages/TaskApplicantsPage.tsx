import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, CheckCircle, ShieldCheck, DollarSign, Clock, ExternalLink } from 'lucide-react';
import { ApplicationDTO, TaskDTO, ApplicationStatus } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Card,
  CardContent,
  Badge,
  Avatar,
  EmptyState,
  ErrorState,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const TaskApplicantsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<TaskDTO | null>(null);
  const [applicants, setApplicants] = useState<ApplicationDTO[]>([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const [taskData, appsData] = await Promise.all([
        marketplaceService.getTaskById(id),
        marketplaceService.getTaskApplicants(id),
      ]);
      setTask(taskData);
      setApplicants(Array.isArray(appsData) ? appsData : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load task applicants';
      setError(msg);
      setApplicants([]);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAccept = async (applicationId: string) => {
    if (!window.confirm('Accept this student proposal and create an active contract?')) return;
    setActionInProgress(applicationId);
    try {
      await marketplaceService.acceptApplication(applicationId);
      await fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to accept application';
      alert(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleReject = async (applicationId: string) => {
    if (!window.confirm('Decline this proposal?')) return;
    setActionInProgress(applicationId);
    try {
      await marketplaceService.rejectApplication(applicationId);
      await fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to reject application';
      alert(msg);
    } finally {
      setActionInProgress(null);
    }
  };

  const safeApplicants = Array.isArray(applicants) ? applicants : [];

  const filteredApplicants = safeApplicants.filter((app) => {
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
            Contract Assigned
          </Badge>
        );
      case ApplicationStatus.REJECTED:
        return (
          <Badge variant="danger" size="sm">
            Declined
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
        title={task ? `Applicants: ${task.title}` : 'Task Applicants & Candidates'}
        description="Inspect submitted student proposals, review candidate portfolios, and accept student work contracts."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', to: '/provider/tasks' },
          { label: task?.title || 'Task Details', to: `/tasks/${id}` },
          { label: 'Applicants', current: true },
        ]}
      />

      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto text-sm font-semibold">
        {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'].map((tab) => {
          const count =
            tab === 'ALL'
              ? safeApplicants.length
              : safeApplicants.filter((a) => a.status === tab).length;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 border-b-2 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === tab
                  ? 'border-brand-blue text-brand-blue'
                  : 'border-transparent text-slate-500 hover:text-brand-navy'
              }`}
            >
              <span>
                {tab === 'ALL'
                  ? 'All Candidates'
                  : tab === 'PENDING'
                    ? 'Pending Review'
                    : tab === 'ACCEPTED'
                      ? 'Accepted'
                      : 'Declined'}
              </span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === tab ? 'bg-brand-ice text-brand-blue' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading && (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center shadow-subtle flex flex-col items-center justify-center space-y-3">
          <Spinner size="lg" />
          <p className="text-sm font-medium text-slate-600">Loading candidate proposals...</p>
        </div>
      )}

      {!isLoading && error && (
        <ErrorState title="Error Loading Applicants" message={error} onRetry={fetchData} />
      )}

      {!isLoading && !error && filteredApplicants.length === 0 && (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={<Users className="h-8 w-8 text-brand-blue" />}
              title="No Applicants in this View"
              description="No proposals match the current filter. As students discover your task in the marketplace, their applications will populate here."
            />
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && filteredApplicants.length > 0 && (
        <div className="space-y-4">
          {filteredApplicants.map((app) => {
            const seekerName = `${app.seeker?.firstName || 'Student'} ${app.seeker?.lastName || 'Applicant'}`;
            const isPending =
              app.status === ApplicationStatus.PENDING ||
              app.status === ApplicationStatus.SHORTLISTED;
            const isProcessing = actionInProgress === app.id;

            return (
              <Card
                key={app.id}
                className="border-surface-border shadow-subtle hover:border-slate-300 transition-colors"
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <Avatar name={seekerName} size="md" status="online" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-brand-navy">{seekerName}</h4>
                          {app.seeker?.isStudentVerified && (
                            <span className="inline-flex items-center text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                              <ShieldCheck className="w-3 h-3 mr-0.5" />
                              Verified Student
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {app.seeker?.universityName || 'Verified Campus Student'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(app.status)}
                      <span className="text-xs text-slate-400">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Proposal Note */}
                  {app.coverNote && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      <strong className="block text-brand-navy font-semibold mb-1">
                        Candidate Proposal Pitch:
                      </strong>
                      "{app.coverNote}"
                    </div>
                  )}

                  {/* Skills tags */}
                  {app.seeker?.skills && app.seeker.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {app.seeker.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Pricing & Decision Footer */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs">
                      <span className="flex items-center font-bold text-brand-navy">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600 -mr-0.5" />
                        Proposed Rate: ${(app.proposedRate || task?.budget || 0).toFixed(2)}
                      </span>
                      {app.estimatedDays && (
                        <span className="flex items-center gap-1 text-slate-500 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          Delivery in {app.estimatedDays} days
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Link to={`/applicants/${app.seekerId}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                        >
                          View Portfolio
                        </Button>
                      </Link>

                      {isPending && task?.status === 'OPEN' && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isProcessing}
                            isLoading={isProcessing}
                            onClick={() => handleAccept(app.id)}
                            rightIcon={<CheckCircle className="h-3.5 w-3.5" />}
                          >
                            Accept & Assign
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isProcessing}
                            onClick={() => handleReject(app.id)}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          >
                            Decline
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
