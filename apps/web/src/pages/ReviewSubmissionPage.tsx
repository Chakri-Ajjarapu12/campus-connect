import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, AlertTriangle, Sparkles, ExternalLink, FileText } from 'lucide-react';
import { TaskDTO, WorkSubmissionDTO } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  FormField,
  Textarea,
  Alert,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const ReviewSubmissionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<TaskDTO | null>(null);
  const [submission, setSubmission] = useState<WorkSubmissionDTO | null>(null);
  const [feedback, setFeedback] = useState('');
  const [actionDone, setActionDone] = useState<'approved' | 'revision' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);
    marketplaceService
      .getTaskById(id)
      .then((taskData) => {
        setTask(taskData);
        // Find latest submission from assignment
        if (
          taskData.assignment &&
          taskData.assignment.submissions &&
          taskData.assignment.submissions.length > 0
        ) {
          setSubmission(taskData.assignment.submissions[0] || null);
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to load task submission briefing';
        setErrorMessage(msg);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleAction = async (action: 'APPROVE' | 'REQUEST_REVISION') => {
    if (!submission) {
      setErrorMessage('No active submission located to review.');
      return;
    }

    if (action === 'REQUEST_REVISION' && feedback.trim().length < 5) {
      setErrorMessage(
        'Please provide specific feedback notes explaining what revisions are required.',
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await marketplaceService.reviewSubmission(submission.id, {
        action,
        feedbackNotes: feedback.trim() || undefined,
      });
      setActionDone(action === 'APPROVE' ? 'approved' : 'revision');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to record submission review';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-16 text-center shadow-subtle flex flex-col items-center justify-center space-y-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-slate-600">Loading work deliverable for review...</p>
      </div>
    );
  }

  const revisionNumber = submission?.revisionNumber || 1;

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Review Work Deliverable"
        description="Inspect submitted deliverables, confirm satisfaction to mark ready for payment settlement, or submit revision feedback."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', to: '/provider/tasks' },
          { label: task?.title || 'Task Details', to: `/tasks/${id}` },
          { label: 'Review Submission', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2 mb-1">
            <Badge variant="primary" size="sm">
              Revision #{revisionNumber}
            </Badge>
            <Badge variant="warning" size="sm">
              UNDER REVIEW
            </Badge>
            {task && (
              <span className="text-xs text-slate-500">Budget: ${task.budget.toFixed(2)}</span>
            )}
          </div>
          <CardTitle>
            {task?.title ? `Deliverables for: ${task.title}` : 'Deliverable Inspection Panel'}
          </CardTitle>
          <CardDescription>
            Carefully verify deliverable completeness before approving work.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {errorMessage && (
            <Alert variant="danger" title="Review Error">
              {errorMessage}
            </Alert>
          )}

          {actionDone ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-950">
                {actionDone === 'approved'
                  ? 'Deliverable Approved & Ready for Settlement!'
                  : 'Revision Request Dispatched!'}
              </h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                {actionDone === 'approved'
                  ? 'The deliverable has been verified. The task is now marked ready for the separate payment disbursement phase.'
                  : 'The student has received your revision feedback notes and the contract is marked for revision.'}
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <Link to="/provider/tasks">
                  <Button variant="primary" size="sm">
                    Back to Posted Tasks
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Submission Notes */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-brand-navy block">Student Submission Notes:</span>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {submission?.submissionNotes || 'No notes provided by student.'}
                </p>
              </div>

              {/* External Links */}
              {submission?.externalLinks && submission.externalLinks.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Submitted External Deliverable Links
                  </h4>
                  <div className="space-y-2">
                    {submission.externalLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 rounded-xl border border-surface-border hover:border-brand-blue bg-white text-xs font-medium text-brand-blue hover:underline transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="truncate">{link}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Attachments */}
              {submission?.attachments && submission.attachments.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Uploaded Deliverable Attachments
                  </h4>
                  <div className="space-y-2">
                    {submission.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-surface-border bg-slate-50 text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-brand-blue shrink-0" />
                          <span className="font-semibold text-slate-700 truncate">
                            {att.fileName}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            ({(att.fileSizeBytes / 1024).toFixed(0)} KB)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <FormField
                label="Provider Feedback & Revision Instructions"
                helperText="Required only if requesting revisions. Be specific regarding what changes are needed."
              >
                <Textarea
                  rows={4}
                  placeholder="Provide constructive feedback or revision requirements..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </FormField>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={isSubmitting}
                  onClick={() => handleAction('REQUEST_REVISION')}
                  leftIcon={<AlertTriangle className="h-4 w-4" />}
                >
                  Request Revisions
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                  onClick={() => handleAction('APPROVE')}
                  rightIcon={<Sparkles className="h-4 w-4" />}
                >
                  Approve Deliverable
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
