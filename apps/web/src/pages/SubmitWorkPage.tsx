import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UploadCloud, CheckCircle, Send, Link as LinkIcon } from 'lucide-react';
import { TaskAssignmentDTO } from '@campusconnect/shared';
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
  Input,
  Textarea,
  Checkbox,
  Alert,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const SubmitWorkPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<TaskAssignmentDTO | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    // Attempt to load by assignment ID
    marketplaceService
      .getAssignmentDetails(id)
      .then((data) => setAssignment(data))
      .catch(async () => {
        // Fallback: check my assignments list in case task ID was passed in route
        try {
          const list = await marketplaceService.getMyAssignments();
          const match = list.find((a) => a.id === id || a.taskId === id);
          if (match) {
            setAssignment(match);
          } else {
            setErrorMessage('Assignment contract could not be located.');
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Failed to locate assignment contract';
          setErrorMessage(msg);
        }
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;
    setErrorMessage(null);

    if (submissionNotes.trim().length < 10) {
      setErrorMessage(
        'Submission notes must be at least 10 characters describing your deliverables.',
      );
      return;
    }

    if (!agreed) {
      setErrorMessage('You must confirm the integrity affirmation before submitting work.');
      return;
    }

    const links = externalUrl.trim() ? [externalUrl.trim()] : [];

    setIsSubmitting(true);
    try {
      await marketplaceService.submitWork(assignment.id, {
        submissionNotes: submissionNotes.trim(),
        externalLinks: links,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit deliverable for review';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const revisionNumber = (assignment?.submissions?.length || 0) + 1;

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-16 text-center shadow-subtle flex flex-col items-center justify-center space-y-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-slate-600">Loading assignment details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Submit Work Deliverable"
        description="Upload completed deliverables, share project URLs, and document your revision changelog."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'Assigned Tasks', to: '/seeker/assigned' },
          { label: 'Submit Work', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2 mb-1">
            <Badge variant="primary" size="sm">
              Revision #{revisionNumber}
            </Badge>
            <span className="text-xs text-slate-500">
              Contract #{assignment?.id?.slice(0, 8) || id?.slice(0, 8)}
            </span>
          </div>
          <CardTitle>
            {assignment?.task?.title
              ? `Deliverables for: ${assignment.task.title}`
              : 'Deliverable Submission Form'}
          </CardTitle>
          <CardDescription>
            The task provider will review your deliverables, confirm satisfaction, or request
            revisions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <div className="mb-5">
              <Alert variant="danger" title="Submission Error">
                {errorMessage}
              </Alert>
            </div>
          )}

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-900">Work Submitted for Review!</h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                Your submission has transitioned to `UNDER_REVIEW`. The task provider has been
                notified.
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <Link to="/seeker/assigned">
                  <Button variant="primary" size="sm">
                    Return to Assigned Tasks
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField
                label="Deliverable Notes & Summary"
                required
                helperText="Summarize the work done, key milestones reached, or specific instructions for reviewing your deliverables."
              >
                <Textarea
                  rows={5}
                  placeholder="Describe your completed work, test credentials, or instructions..."
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  required
                />
              </FormField>

              <FormField
                label="External Project / Deliverable URL"
                helperText="Link to Google Drive, GitHub repository, Figma project, or deployment preview."
              >
                <Input
                  type="url"
                  placeholder="https://github.com/username/project or https://drive.google.com/..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  prefixIcon={<LinkIcon className="h-4 w-4" />}
                />
              </FormField>

              {/* Upload Dropzone Guidelines */}
              <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2 bg-slate-50/50">
                <UploadCloud className="h-8 w-8 text-brand-blue mx-auto" />
                <p className="text-xs font-semibold text-brand-navy">
                  Verified Project Links & Secure Evidence Storage
                </p>
                <p className="text-[11px] text-slate-400">
                  Provide external links to shared repositories, cloud docs, or deployment endpoints
                  (Max 25MB per file supported).
                </p>
              </div>

              <div className="pt-2">
                <Checkbox
                  label="Academic & Professional Integrity Affirmation"
                  description="I certify that all work submitted is my original contribution, meets all agreed-upon requirements, and complies with university policies."
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  required
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <Link to="/seeker/assigned">
                  <Button variant="ghost" size="md">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!agreed || isSubmitting}
                  isLoading={isSubmitting}
                  rightIcon={<Send className="h-4 w-4" />}
                >
                  Submit for Provider Review
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
