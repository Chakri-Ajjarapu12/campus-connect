import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Clock, CheckCircle, FileText, Search, ArrowRight, TrendingUp } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Button,
  PageHeader,
  EmptyState,
} from '../components/ui';

export const SeekerDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      {/* Page Header */}
      <PageHeader
        title="Welcome to CampusConnect"
        description="Your student workstation for discovering opportunities, tracking assigned deliverables, and managing earnings."
        badge={
          <Badge variant="brand" size="md">
            Student Workstation
          </Badge>
        }
        actions={
          <Link to="/tasks">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Find New Tasks
            </Button>
          </Link>
        }
      />

      {/* Summary Cards Layout Placeholders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Available Balance Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Available Balance
              </span>
              <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">$0.00</span>
              <Badge variant="neutral" size="sm">
                USD
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Ready for payout withdrawal</p>
          </CardContent>
        </Card>

        {/* Pending Balance Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pending Escrow
              </span>
              <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">$0.00</span>
              <Badge variant="warning" size="sm">
                Reserved
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Locked in active assignments</p>
          </CardContent>
        </Card>

        {/* Active Tasks Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Active Tasks
              </span>
              <div className="h-8 w-8 rounded-lg bg-blue-100 text-brand-blue flex items-center justify-center">
                <CheckCircle className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">0</span>
              <span className="text-xs text-slate-500">In Progress</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Deliverables underway</p>
          </CardContent>
        </Card>

        {/* Pending Proposals Placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Applications
              </span>
              <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-brand-navy">0</span>
              <span className="text-xs text-slate-500">Submitted</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Awaiting provider review</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Deadlines Section */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Deadlines</CardTitle>
                <CardDescription>Track assigned tasks requiring delivery</CardDescription>
              </div>
              <Link to="/seeker/assigned">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={<Clock className="h-6 w-6 text-slate-400" />}
                title="No active deliverables due"
                description="You currently have no tasks assigned. Browse open campus postings to apply for flexible micro-tasks."
                action={
                  <Link to="/tasks">
                    <Button variant="primary" size="sm" leftIcon={<Search className="h-4 w-4" />}>
                      Browse Open Tasks
                    </Button>
                  </Link>
                }
              />
            </CardContent>
          </Card>
        </div>

        {/* Secondary Info / Tips Section */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Verification</CardTitle>
              <CardDescription>Increase your hire rate on campus</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-surface-border text-xs space-y-1.5">
                <div className="flex items-center space-x-2 text-brand-navy font-bold">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Institutional Domain</span>
                </div>
                <p className="text-slate-500">
                  Your university email confirms basic campus enrollment.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs space-y-1.5">
                <div className="flex items-center space-x-2 text-brand-royal font-bold">
                  <TrendingUp className="h-4 w-4 text-brand-blue shrink-0" />
                  <span>Student ID Badge</span>
                </div>
                <p className="text-slate-600">
                  Upload your student ID in Profile Settings to unlock restricted research tasks.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Link to="/profile/edit" className="w-full">
                <Button variant="outline" size="sm" fullWidth>
                  Complete Profile Setup
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};
