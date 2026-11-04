import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UploadCloud, CheckCircle, Send, Link as LinkIcon } from 'lucide-react';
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
} from '../components/ui';

export const SubmitWorkPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
              Revision #1
            </Badge>
            <span className="text-xs text-slate-500">Task #{id?.slice(0, 8) || 'sample'}</span>
          </div>
          <CardTitle>Deliverable Submission Form</CardTitle>
          <CardDescription>
            The task provider has 72 hours to review your deliverables, confirm satisfaction, or
            request revisions.
          </CardDescription>
        </CardHeader>
        <CardContent>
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

              {/* Upload Dropzone Placeholder */}
              <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2 hover:border-brand-blue transition-colors bg-slate-50/50">
                <UploadCloud className="h-8 w-8 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-brand-navy">
                  Drag and drop deliverable files here, or click to browse
                </p>
                <p className="text-[11px] text-slate-400">
                  Supports ZIP, PDF, PNG, JPG, MP4 (Max 25MB per file)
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
                  disabled={!agreed}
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
