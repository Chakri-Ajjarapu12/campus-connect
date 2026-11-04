import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ShieldCheck } from 'lucide-react';
import { TaskDTO } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  FormField,
  Input,
  Textarea,
  Checkbox,
  Alert,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const ApplyTaskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<TaskDTO | null>(null);
  const [pitch, setPitch] = useState('');
  const [rate, setRate] = useState('');
  const [days, setDays] = useState('3');
  const [agreedToConduct, setAgreedToConduct] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoadingTask, setIsLoadingTask] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    marketplaceService
      .getTaskById(id)
      .then((data) => {
        setTask(data);
        setRate(String(data.budget));
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to retrieve task information';
        setErrorMessage(msg);
      })
      .finally(() => {
        setIsLoadingTask(false);
      });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setErrorMessage(null);

    if (pitch.trim().length < 10) {
      setErrorMessage('Proposal pitch must be at least 10 characters long.');
      return;
    }

    if (!agreedToConduct) {
      setErrorMessage('You must accept the academic integrity pledge to submit an application.');
      return;
    }

    setIsSubmitting(true);
    try {
      await marketplaceService.applyForTask(id, {
        coverNote: pitch.trim(),
        proposedRate: rate ? Number(rate) : undefined,
        estimatedDays: days ? Number(days) : undefined,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to submit application. Please check your inputs.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingTask) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-16 text-center shadow-subtle flex flex-col items-center justify-center space-y-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-slate-600">Loading task details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Apply for Task Opportunity"
        description="Submit your pitch, confirm your proposed delivery timeline, and pitch your qualifications."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', to: '/tasks' },
          { label: task?.title || 'Task Details', to: `/tasks/${id || 'sample'}` },
          { label: 'Submit Application', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Proposal Pitch & Availability</CardTitle>
          <CardDescription>
            {task ? (
              <span>
                Applying for: <strong className="text-brand-navy">{task.title}</strong> (Posted
                budget: ${task.budget.toFixed(2)})
              </span>
            ) : (
              'The task provider will review your pitch, past academic experience, and portfolio links.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <div className="mb-5">
              <Alert variant="danger" title="Application Error">
                {errorMessage}
              </Alert>
            </div>
          )}

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-900">Application Submitted!</h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                Your proposal has been logged. You will receive an in-app notification when the
                provider reviews your pitch.
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <Link to="/seeker/applications">
                  <Button variant="primary" size="sm">
                    View My Applications
                  </Button>
                </Link>
                <Link to="/tasks">
                  <Button variant="outline" size="sm">
                    Browse More Tasks
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField
                label="Proposed Rate ($ USD)"
                required
                helperText="Proposed compensation for completing the full task scope."
              >
                <Input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  min="1"
                  step="0.01"
                  required
                />
              </FormField>

              <FormField
                label="Estimated Completion Time (Days)"
                required
                helperText="Target delivery time in calendar days."
              >
                <Input
                  type="number"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  min="1"
                  max="60"
                  required
                />
              </FormField>

              <FormField
                label="Cover Pitch & Qualifications"
                required
                helperText="Highlight relevant coursework, past campus projects, or link your GitHub/portfolio."
              >
                <Textarea
                  rows={5}
                  placeholder="Explain why you are an ideal fit for this task, your availability, and your planned approach..."
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  required
                />
              </FormField>

              <div className="pt-2">
                <Checkbox
                  label="Academic Integrity & Student Marketplace Pledge"
                  description="I confirm this proposal adheres to institutional honor codes, university academic integrity policies, and CampusConnect marketplace standards."
                  checked={agreedToConduct}
                  onChange={(e) => setAgreedToConduct(e.target.checked)}
                  required
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <Link to={`/tasks/${id || ''}`}>
                  <Button variant="ghost" size="md">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!agreedToConduct || isSubmitting}
                  isLoading={isSubmitting}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Submit Application
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
