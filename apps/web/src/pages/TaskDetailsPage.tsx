import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Calendar, Users, ShieldCheck, Edit } from 'lucide-react';
import { TaskDTO, TaskStatus, TaskType } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Avatar,
  Spinner,
  ErrorState,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';
import { useAuth } from '../context/AuthContext';

export const TaskDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [task, setTask] = useState<TaskDTO | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    marketplaceService
      .getTaskById(id)
      .then((data) => setTask(data))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to load task briefing';
        setError(msg);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-16 text-center shadow-subtle flex flex-col items-center justify-center space-y-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-slate-600">
          Loading task briefing and requirements...
        </p>
      </div>
    );
  }

  if (error || !task) {
    return (
      <ErrorState
        title="Task Not Found"
        message={error || 'The requested task listing could not be found.'}
        onRetry={() => {
          if (id) {
            setIsLoading(true);
            marketplaceService
              .getTaskById(id)
              .then((data) => setTask(data))
              .catch((err: unknown) => {
                const msg = err instanceof Error ? err.message : 'Failed to load task';
                setError(msg);
              })
              .finally(() => setIsLoading(false));
          }
        }}
      />
    );
  }

  const isOwner = user && user.id === task.providerId;
  const deadlineDate = new Date(task.deadline);
  const grossBudget = task.budget;
  const platformFee = grossBudget * 0.1;
  const netPayout = grossBudget - platformFee;

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.OPEN:
        return (
          <Badge variant="success" size="sm" dot>
            OPEN FOR APPLICATIONS
          </Badge>
        );
      case TaskStatus.ASSIGNED:
        return (
          <Badge variant="primary" size="sm" dot>
            ASSIGNED
          </Badge>
        );
      case TaskStatus.UNDER_REVIEW:
        return (
          <Badge variant="warning" size="sm" dot>
            WORK UNDER REVIEW
          </Badge>
        );
      case TaskStatus.REVISION_REQUESTED:
        return (
          <Badge variant="warning" size="sm" dot>
            REVISION REQUESTED
          </Badge>
        );
      case TaskStatus.PAYMENT_PENDING:
        return (
          <Badge variant="primary" size="sm" dot>
            PAYMENT SETTLEMENT PENDING
          </Badge>
        );
      case TaskStatus.COMPLETED:
        return (
          <Badge variant="success" size="sm" dot>
            COMPLETED
          </Badge>
        );
      case TaskStatus.CLOSED:
        return (
          <Badge variant="neutral" size="sm">
            CLOSED
          </Badge>
        );
      case TaskStatus.DRAFT:
        return (
          <Badge variant="neutral" size="sm">
            DRAFT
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
        title="Task Briefing & Requirements"
        description="Review complete scope of work, deliverables, compensation, and apply to complete the task."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', to: '/tasks' },
          { label: task.title, current: true },
        ]}
        action={
          isOwner ? (
            <div className="flex gap-2">
              <Link to={`/tasks/${task.id}/applicants`}>
                <Button variant="primary" size="md" rightIcon={<Users className="h-4 w-4" />}>
                  Applicants ({task.applicantCount})
                </Button>
              </Link>
              {task.status === TaskStatus.OPEN && (
                <Link to={`/tasks/${task.id}/edit`}>
                  <Button variant="outline" size="md" leftIcon={<Edit className="h-4 w-4" />}>
                    Edit Task
                  </Button>
                </Link>
              )}
            </div>
          ) : task.status === TaskStatus.OPEN ? (
            <Link to={`/tasks/${task.id}/apply`}>
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Apply for this Task
              </Button>
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scope & Deliverables */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="primary" size="sm">
                  {task.category?.name || 'General Category'}
                </Badge>
                <Badge
                  variant={task.taskType === TaskType.REMOTE ? 'neutral' : 'warning'}
                  size="sm"
                >
                  {task.taskType === TaskType.REMOTE ? 'Remote Gig' : 'On-Campus'}
                </Badge>
                {getStatusBadge(task.status)}
              </div>
              <CardTitle className="text-xl sm:text-2xl text-brand-navy">{task.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-slate-700">
              <div>
                <h4 className="font-bold text-brand-navy mb-2">Task Scope & Description</h4>
                <p className="leading-relaxed text-slate-600 whitespace-pre-line">
                  {task.description}
                </p>
              </div>

              {task.deliverablesDescription && (
                <div>
                  <h4 className="font-bold text-brand-navy mb-2">Deliverables Checklist</h4>
                  <div className="p-4 rounded-xl bg-surface-off border border-surface-border text-slate-600 whitespace-pre-line text-xs sm:text-sm">
                    {task.deliverablesDescription}
                  </div>
                </div>
              )}

              {task.skills && task.skills.length > 0 && (
                <div>
                  <h4 className="font-bold text-brand-navy mb-2">Required Skills & Expertise</h4>
                  <div className="flex flex-wrap gap-2">
                    {task.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">Deadline</span>
                  <span className="font-bold text-slate-700 mt-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-brand-blue" />
                    {deadlineDate.toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">
                    Max Revisions
                  </span>
                  <span className="font-bold text-slate-700 mt-1 block">
                    {task.maxRevisions} Revision Cycle{task.maxRevisions === 1 ? '' : 's'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">Applicants</span>
                  <span className="font-bold text-slate-700 mt-1 block">
                    {task.applicantCount} / {task.maxApplicants} max
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Financial & Provider Summary */}
        <div className="space-y-6">
          {/* Compensation & Escrow */}
          <Card>
            <CardHeader>
              <CardTitle>Compensation & Escrow</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 uppercase font-semibold">
                  Agreed Task Budget
                </span>
                <p className="text-3xl font-extrabold text-brand-navy mt-1">
                  ${grossBudget.toFixed(2)}
                </p>
                <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  100% Guaranteed Balance Reservation
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Gross Budget:</span>
                  <span className="font-semibold text-brand-navy">${grossBudget.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Platform Fee (10%):</span>
                  <span className="font-semibold text-slate-500">-${platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 font-bold text-brand-blue text-sm">
                  <span>Net Student Payout:</span>
                  <span>${netPayout.toFixed(2)}</span>
                </div>
              </div>

              {!isOwner && task.status === TaskStatus.OPEN && (
                <Link to={`/tasks/${task.id}/apply`} className="block">
                  <Button variant="primary" size="md" fullWidth>
                    Apply Now
                  </Button>
                </Link>
              )}

              {isOwner && (
                <Link to={`/tasks/${task.id}/applicants`} className="block">
                  <Button variant="outline" size="md" fullWidth>
                    View All Applicants ({task.applicantCount})
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Provider Card */}
          <Card>
            <CardHeader>
              <CardTitle>Task Provider</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar
                  name={`${task.provider?.firstName || 'Campus'} ${task.provider?.lastName || 'Provider'}`}
                  size="md"
                  status="online"
                />
                <div>
                  <h4 className="text-sm font-bold text-brand-navy">
                    {task.provider?.firstName || 'Campus'} {task.provider?.lastName || 'Provider'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {task.provider?.universityName || 'Verified University Member'}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Campus Provider
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
