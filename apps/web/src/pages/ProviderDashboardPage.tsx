import React from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Briefcase, Users, CheckCircle, DollarSign, Inbox } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  PageHeader,
  EmptyState,
} from '../components/ui';

export const ProviderDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      {/* Page Header */}
      <PageHeader
        title="Task Provider Operations Hub"
        description="Create campus opportunities, review candidate proposals, and inspect delivered work deliverables."
        badge={
          <Badge variant="brand" size="md">
            Provider Workspace
          </Badge>
        }
        actions={
          <Link to="/tasks/new">
            <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Post a New Task
            </Button>
          </Link>
        }
      />

      {/* Metric Cards Layout Placeholders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Posted Tasks Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Posted Tasks
              </span>
              <div className="h-8 w-8 rounded-lg bg-blue-100 text-brand-blue flex items-center justify-center">
                <Briefcase className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">0</span>
              <Badge variant="neutral" size="sm">
                Active
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Open listings accepting applicants</p>
          </CardContent>
        </Card>

        {/* Applicants Awaiting Review Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Applicants
              </span>
              <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">0</span>
              <span className="text-xs text-slate-500">Unreviewed</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Student proposals pending decision</p>
          </CardContent>
        </Card>

        {/* In-Progress Tasks Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                In-Progress
              </span>
              <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                <CheckCircle className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">0</span>
              <span className="text-xs text-slate-500">Executing</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Assigned students working</p>
          </CardContent>
        </Card>

        {/* Funds in Escrow / Reserved Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Reserved Funds
              </span>
              <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">$0.00</span>
              <Badge variant="success" size="sm">
                Committed
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Encumbered for accepted tasks</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Task Postings</CardTitle>
              <CardDescription>
                Review candidate pipelines and deliverable submissions
              </CardDescription>
            </div>
            <Link to="/provider/tasks">
              <Button variant="ghost" size="sm">
                View All Posted Tasks
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<Inbox className="h-6 w-6 text-slate-400" />}
              title="No task opportunities posted yet"
              description="Post your first campus task opportunity to find skilled and verified student talent for research, coding, tutoring, or campus errands."
              action={
                <Link to="/tasks/new">
                  <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                    Create Task Listing
                  </Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
