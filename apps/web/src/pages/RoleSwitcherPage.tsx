import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, CheckCircle, ArrowRight } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '../components/ui';

export const RoleSwitcherPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Workspace & Role Switcher"
        description="Switch your active platform context between discovering tasks as a student and creating task opportunities as a provider."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Role Switcher', current: true },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Work Seeker Workspace Card */}
        <Card className="hover:border-brand-blue transition-colors cursor-pointer group">
          <CardHeader>
            <div className="h-12 w-12 rounded-2xl bg-brand-ice text-brand-blue flex items-center justify-center mb-2">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="flex items-center space-x-2">
              <CardTitle>Work Seeker Workspace</CardTitle>
              <Badge variant="primary" size="sm">
                Student Mode
              </Badge>
            </div>
            <CardDescription>
              Discover open campus tasks, earn flexible income, track submitted proposals, and build
              your verified portfolio.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-brand-blue" />
                <span>Browse verified university tasks</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-brand-blue" />
                <span>Track applications and accepted awards</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-brand-blue" />
                <span>Withdraw earnings directly to your bank</span>
              </li>
            </ul>

            <Button
              variant="primary"
              size="md"
              fullWidth
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/dashboard/seeker')}
            >
              Enter Student Workspace
            </Button>
          </CardContent>
        </Card>

        {/* Task Provider Workspace Card */}
        <Card className="hover:border-brand-blue transition-colors cursor-pointer group">
          <CardHeader>
            <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mb-2">
              <Briefcase className="h-6 w-6" />
            </div>
            <div className="flex items-center space-x-2">
              <CardTitle>Task Provider Workspace</CardTitle>
              <Badge variant="default" size="sm">
                Provider Mode
              </Badge>
            </div>
            <CardDescription>
              Create tasks, hire vetted student talent, manage deliverable milestones, and release
              guaranteed escrow payments.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-slate-600" />
                <span>Post gigs and campus opportunities</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-slate-600" />
                <span>Vet student applicants & portfolios</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="h-3.5 w-3.5 text-slate-600" />
                <span>Review submissions & manage escrow</span>
              </li>
            </ul>

            <Button
              variant="outline"
              size="md"
              fullWidth
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/dashboard/provider')}
            >
              Enter Provider Workspace
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
