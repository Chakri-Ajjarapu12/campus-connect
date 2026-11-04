import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, CheckCircle, ArrowRight, Check } from 'lucide-react';
import { UserRole } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Alert,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';

export const RoleSwitcherPage: React.FC = () => {
  const { user, selectRole } = useAuth();
  const navigate = useNavigate();
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentRole = user?.activeRole || UserRole.WORK_SEEKER;

  const handleRoleSelection = async (newRole: UserRole.WORK_SEEKER | UserRole.TASK_PROVIDER) => {
    setErrorMessage(null);
    setLoadingRole(newRole);

    try {
      await selectRole(newRole);
      if (newRole === UserRole.WORK_SEEKER) {
        navigate('/dashboard/seeker');
      } else {
        navigate('/dashboard/provider');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        // Fallback navigation if offline/mock
        if (newRole === UserRole.WORK_SEEKER) {
          navigate('/dashboard/seeker');
        } else {
          navigate('/dashboard/provider');
        }
      }
    } finally {
      setLoadingRole(null);
    }
  };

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

      {errorMessage && (
        <Alert variant="danger" title="Role Selection Notice">
          {errorMessage}
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Work Seeker Workspace Card */}
        <Card
          className={`transition-all cursor-pointer group ${
            currentRole === UserRole.WORK_SEEKER
              ? 'border-brand-blue ring-2 ring-brand-blue/20 shadow-md'
              : 'hover:border-slate-300'
          }`}
        >
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-12 w-12 rounded-2xl bg-brand-ice text-brand-blue flex items-center justify-center">
                <GraduationCap className="h-6 w-6" />
              </div>
              {currentRole === UserRole.WORK_SEEKER && (
                <Badge variant="primary" size="sm">
                  <Check className="h-3 w-3 mr-1 inline" /> Active Workspace
                </Badge>
              )}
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
              variant={currentRole === UserRole.WORK_SEEKER ? 'primary' : 'outline'}
              size="md"
              fullWidth
              isLoading={loadingRole === UserRole.WORK_SEEKER}
              disabled={loadingRole !== null}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => handleRoleSelection(UserRole.WORK_SEEKER)}
            >
              {currentRole === UserRole.WORK_SEEKER
                ? 'Continue in Student Workspace'
                : 'Switch to Student Workspace'}
            </Button>
          </CardContent>
        </Card>

        {/* Task Provider Workspace Card */}
        <Card
          className={`transition-all cursor-pointer group ${
            currentRole === UserRole.TASK_PROVIDER
              ? 'border-brand-blue ring-2 ring-brand-blue/20 shadow-md'
              : 'hover:border-slate-300'
          }`}
        >
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Briefcase className="h-6 w-6" />
              </div>
              {currentRole === UserRole.TASK_PROVIDER && (
                <Badge variant="primary" size="sm">
                  <Check className="h-3 w-3 mr-1 inline" /> Active Workspace
                </Badge>
              )}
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
              variant={currentRole === UserRole.TASK_PROVIDER ? 'primary' : 'outline'}
              size="md"
              fullWidth
              isLoading={loadingRole === UserRole.TASK_PROVIDER}
              disabled={loadingRole !== null}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => handleRoleSelection(UserRole.TASK_PROVIDER)}
            >
              {currentRole === UserRole.TASK_PROVIDER
                ? 'Continue in Provider Workspace'
                : 'Switch to Provider Workspace'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
