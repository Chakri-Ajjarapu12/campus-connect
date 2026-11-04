import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Avatar,
} from '../components/ui';

export const TaskDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Task Briefing & Requirements"
        description="Review complete scope of work, deliverables, compensation, and apply to complete the task."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', to: '/tasks' },
          { label: id ? `Task #${id.slice(0, 8)}` : 'Task Details', current: true },
        ]}
        action={
          <Link to={`/tasks/${id || 'sample'}/apply`}>
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Apply for this Task
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scope & Deliverables */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2 mb-2">
                <Badge variant="primary" size="sm">
                  Web Development
                </Badge>
                <Badge variant="success" size="sm" dot>
                  OPEN FOR APPLICATIONS
                </Badge>
              </div>
              <CardTitle>Next.js Event Registration Landing Page</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-slate-700">
              <div>
                <h4 className="font-bold text-brand-navy mb-2">Task Description</h4>
                <p className="leading-relaxed text-slate-600">
                  Build a responsive single-page event RSVP interface using Tailwind CSS and React.
                  Deliverables must include clean component modularity, mobile navigation, and form
                  validation for student registration data.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-brand-navy mb-2">Deliverables Checklist</h4>
                <ul className="space-y-2">
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>Responsive Next.js application with Tailwind CSS styling</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>RSVP form with email, student ID, and dietary preference validation</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>GitHub repository link and live Vercel deployment preview</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-brand-navy mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                    TypeScript
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                    React
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                    Tailwind CSS
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                    Next.js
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
                <p className="text-3xl font-extrabold text-brand-navy mt-1">$180.00</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">
                  100% Guaranteed Balance Reservation
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Gross Budget:</span>
                  <span className="font-semibold text-brand-navy">$180.00</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Platform Fee (10%):</span>
                  <span className="font-semibold text-slate-500">-$18.00</span>
                </div>
                <div className="flex justify-between py-1 font-bold text-brand-blue text-sm">
                  <span>Net Student Payout:</span>
                  <span>$162.00</span>
                </div>
              </div>

              <Link to={`/tasks/${id || 'sample'}/apply`} className="block">
                <Button variant="primary" size="md" fullWidth>
                  Apply Now
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Provider Card */}
          <Card>
            <CardHeader>
              <CardTitle>Task Provider</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar name="Marcus Vance" size="md" status="online" />
                <div>
                  <h4 className="text-sm font-bold text-brand-navy">Marcus Vance</h4>
                  <p className="text-xs text-slate-500">Stanford Robotics Lab Lead</p>
                  <p className="text-[11px] text-emerald-600 font-medium">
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
