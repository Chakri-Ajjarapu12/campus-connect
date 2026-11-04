import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, PlusCircle, Users, Edit, DollarSign, Calendar, Eye } from 'lucide-react';
import { TaskDTO, TaskStatus } from '@campusconnect/shared';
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

export const ProviderTasksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [tasks, setTasks] = useState<TaskDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await marketplaceService.getMyPostedTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load your posted tasks';
      setError(msg);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCloseTask = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to close this task listing?')) return;
    try {
      await marketplaceService.closeTask(taskId);
      await fetchTasks();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to close task';
      alert(msg);
    }
  };

  const filterTabs = [
    { id: 'ALL', label: 'All Tasks' },
    { id: 'OPEN', label: 'Open for Proposals' },
    { id: 'ASSIGNED', label: 'Assigned / In Progress' },
    { id: 'UNDER_REVIEW', label: 'Under Review' },
    { id: 'COMPLETED', label: 'Completed' },
    { id: 'CLOSED', label: 'Closed' },
  ];

  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const filteredTasks = safeTasks.filter((t) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'ASSIGNED') {
      return t.status === TaskStatus.ASSIGNED || t.status === TaskStatus.IN_PROGRESS;
    }
    return t.status === activeTab;
  });

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.OPEN:
        return (
          <Badge variant="success" size="sm" dot>
            Open for Proposals
          </Badge>
        );
      case TaskStatus.ASSIGNED:
      case TaskStatus.IN_PROGRESS:
        return (
          <Badge variant="primary" size="sm" dot>
            In Progress
          </Badge>
        );
      case TaskStatus.UNDER_REVIEW:
        return (
          <Badge variant="warning" size="sm" dot>
            Deliverables Under Review
          </Badge>
        );
      case TaskStatus.REVISION_REQUESTED:
        return (
          <Badge variant="warning" size="sm" dot>
            Revision Requested
          </Badge>
        );
      case TaskStatus.PAYMENT_PENDING:
        return (
          <Badge variant="primary" size="sm" dot>
            Payment Pending
          </Badge>
        );
      case TaskStatus.COMPLETED:
        return (
          <Badge variant="success" size="sm" dot>
            Completed
          </Badge>
        );
      case TaskStatus.CLOSED:
        return (
          <Badge variant="neutral" size="sm">
            Closed
          </Badge>
        );
      case TaskStatus.DRAFT:
        return (
          <Badge variant="neutral" size="sm">
            Draft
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
        title="My Posted Tasks"
        description="Manage your published marketplace opportunities, review candidate proposals, and monitor deliverable submissions."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', current: true },
        ]}
        action={
          <Link to="/tasks/new">
            <Button variant="primary" size="md" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Post a New Task
            </Button>
          </Link>
        }
      />

      {/* Filter Tabs */}
      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto">
        {filterTabs.map((tab) => {
          const count =
            tab.id === 'ALL'
              ? safeTasks.length
              : tab.id === 'ASSIGNED'
                ? safeTasks.filter(
                    (t) => t.status === TaskStatus.ASSIGNED || t.status === TaskStatus.IN_PROGRESS,
                  ).length
                : safeTasks.filter((t) => t.status === tab.id).length;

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
              <span>{`${tab.label} (${count})`}</span>
            </button>
          );
        })}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center shadow-subtle flex flex-col items-center justify-center space-y-3">
          <Spinner size="lg" />
          <p className="text-sm font-medium text-slate-600">Loading your posted tasks...</p>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <ErrorState title="Error Loading Tasks" message={error} onRetry={fetchTasks} />
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredTasks.length === 0 && (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
              title={
                activeTab === 'ALL' ? 'No Tasks Created Yet' : `No ${activeTab.toLowerCase()} tasks`
              }
              description="Create a task opportunity to connect with verified student talent across your university."
              action={
                <Link to="/tasks/new" className="mt-2 inline-block">
                  <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                    Post a Task Opportunity
                  </Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      )}

      {/* Tasks List */}
      {!isLoading && !error && filteredTasks.length > 0 && (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const isUnderReview = task.status === TaskStatus.UNDER_REVIEW;
            const isOpen = task.status === TaskStatus.OPEN;

            return (
              <Card
                key={task.id}
                className="border-surface-border shadow-subtle hover:border-slate-300 transition-colors"
              >
                <CardContent className="p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {getStatusBadge(task.status)}
                      <Badge variant="neutral" size="sm">
                        {task.category?.name || 'General'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        Posted {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-brand-navy">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="hover:text-brand-blue transition-colors"
                      >
                        {task.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 max-w-3xl">
                      {task.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 pt-1">
                      <span className="flex items-center font-bold text-brand-navy">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600 -mr-0.5" />
                        Budget: ${task.budget.toFixed(2)}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-brand-blue" />
                        Due: {new Date(task.deadline).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-slate-600 font-semibold">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {task.applicantCount} Applicant{task.applicantCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-end lg:self-center shrink-0">
                    {isOpen && (
                      <>
                        <Link to={`/tasks/${task.id}/applicants`}>
                          <Button
                            variant="primary"
                            size="sm"
                            rightIcon={<Users className="h-4 w-4" />}
                          >
                            Applicants ({task.applicantCount})
                          </Button>
                        </Link>
                        <Link to={`/tasks/${task.id}/edit`}>
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Edit className="h-3.5 w-3.5" />}
                          >
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCloseTask(task.id)}
                          className="text-rose-600 hover:text-rose-700"
                        >
                          Close
                        </Button>
                      </>
                    )}

                    {isUnderReview && (
                      <Link to={`/tasks/${task.id}/review-submission`}>
                        <Button
                          variant="primary"
                          size="sm"
                          className="bg-amber-600 hover:bg-amber-700"
                        >
                          Review Submission
                        </Button>
                      </Link>
                    )}

                    {!isOpen && !isUnderReview && (
                      <Link to={`/tasks/${task.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          rightIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          View Details
                        </Button>
                      </Link>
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
