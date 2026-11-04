import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  DollarSign,
  Upload,
  AlertTriangle,
  CheckCircle,
  Calendar,
} from 'lucide-react';
import { TaskAssignmentDTO, AssignmentStatus } from '@campusconnect/shared';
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

export const AssignedTasksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [assignments, setAssignments] = useState<TaskAssignmentDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await marketplaceService.getMyAssignments();
      setAssignments(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load assigned contracts';
      setError(msg);
      setAssignments([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const filterTabs = [
    { id: 'ALL', label: 'All Active Contracts' },
    { id: 'ACTIVE', label: 'In Progress' },
    { id: 'SUBMITTED', label: 'Under Review' },
    { id: 'REVISING', label: 'Revisions Requested' },
    { id: 'COMPLETED', label: 'Completed' },
  ];

  const safeAssignments = Array.isArray(assignments) ? assignments : [];

  const filteredAssignments = safeAssignments.filter((asgn) => {
    if (activeTab === 'ALL') return true;
    return asgn.status === activeTab;
  });

  const getStatusBadge = (status: AssignmentStatus) => {
    switch (status) {
      case AssignmentStatus.ACTIVE:
        return (
          <Badge variant="primary" size="sm" dot>
            In Progress
          </Badge>
        );
      case AssignmentStatus.SUBMITTED:
        return (
          <Badge variant="warning" size="sm" dot>
            Work Under Review
          </Badge>
        );
      case AssignmentStatus.REVISING:
        return (
          <Badge variant="warning" size="sm" dot>
            Revisions Requested
          </Badge>
        );
      case AssignmentStatus.COMPLETED:
        return (
          <Badge variant="success" size="sm" dot>
            Work Approved
          </Badge>
        );
      case AssignmentStatus.TERMINATED:
        return (
          <Badge variant="danger" size="sm">
            Terminated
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
        title="Assigned Work Contracts"
        description="Monitor contracted tasks, manage upcoming deadlines, and upload your deliverables for provider review."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'Assigned Tasks', current: true },
        ]}
        action={
          <Link to="/tasks">
            <Button variant="outline" size="md">
              Browse More Tasks
            </Button>
          </Link>
        }
      />

      {/* Filter Tabs */}
      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto">
        {filterTabs.map((tab) => {
          const count =
            tab.id === 'ALL'
              ? safeAssignments.length
              : safeAssignments.filter((a) => a.status === tab.id).length;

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
          <p className="text-sm font-medium text-slate-600">Loading your assigned contracts...</p>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <ErrorState title="Error Loading Assignments" message={error} onRetry={fetchAssignments} />
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredAssignments.length === 0 && (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
              title={
                activeTab === 'ALL'
                  ? 'No Assigned Tasks Yet'
                  : `No ${activeTab.toLowerCase()} assignments`
              }
              description="When a task provider accepts your application, your active contract and deliverable submission controls will appear here."
              action={
                <Link to="/tasks" className="mt-2 inline-block">
                  <Button variant="primary" size="sm">
                    Find Tasks to Apply
                  </Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      )}

      {/* Assignments Grid */}
      {!isLoading && !error && filteredAssignments.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {filteredAssignments.map((assignment) => {
            const dueDate = new Date(assignment.dueDate);
            const isDueSoon =
              dueDate.getTime() - Date.now() < 2 * 24 * 60 * 60 * 1000 &&
              assignment.status !== AssignmentStatus.COMPLETED;
            const canSubmit =
              assignment.status === AssignmentStatus.ACTIVE ||
              assignment.status === AssignmentStatus.REVISING;

            return (
              <Card
                key={assignment.id}
                className="border-surface-border shadow-subtle hover:border-slate-300 transition-colors"
              >
                <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {getStatusBadge(assignment.status)}
                      <span className="text-xs text-slate-400">
                        Assigned on {new Date(assignment.assignedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-brand-navy">
                      <Link
                        to={`/tasks/${assignment.taskId}`}
                        className="hover:text-brand-blue transition-colors"
                      >
                        {assignment.task?.title || `Contract #${assignment.id.slice(0, 8)}`}
                      </Link>
                    </h3>

                    {assignment.task?.deliverablesDescription && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        Deliverables: {assignment.task.deliverablesDescription}
                      </p>
                    )}

                    {assignment.status === AssignmentStatus.REVISING &&
                      assignment.submissions &&
                      assignment.submissions[0]?.feedbackNotes && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                          <strong className="font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            Provider Revision Feedback:
                          </strong>
                          <p>{assignment.submissions[0].feedbackNotes}</p>
                        </div>
                      )}

                    <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 pt-1">
                      <span className="flex items-center font-bold text-brand-navy">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600 -mr-0.5" />
                        Agreed: ${assignment.agreedAmount.toFixed(2)}
                      </span>
                      <span
                        className={`flex items-center gap-1 font-semibold ${
                          isDueSoon ? 'text-amber-600' : 'text-slate-600'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        Due: {dueDate.toLocaleDateString()}
                      </span>
                      {assignment.submissions && assignment.submissions.length > 0 && (
                        <span className="text-slate-500">
                          {assignment.submissions.length} submission
                          {assignment.submissions.length === 1 ? '' : 's'} logged
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {canSubmit && (
                      <Link to={`/tasks/${assignment.id}/submit`}>
                        <Button
                          variant="primary"
                          size="md"
                          rightIcon={<Upload className="h-4 w-4" />}
                        >
                          {assignment.status === AssignmentStatus.REVISING
                            ? 'Submit Revision'
                            : 'Submit Work'}
                        </Button>
                      </Link>
                    )}

                    {assignment.status === AssignmentStatus.SUBMITTED && (
                      <div className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Awaiting Provider Review
                      </div>
                    )}

                    {assignment.status === AssignmentStatus.COMPLETED && (
                      <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Deliverable Approved
                      </div>
                    )}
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
