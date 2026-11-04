import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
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
} from '../components/ui';

export const ReviewSubmissionPage: React.FC = () => {
  const [feedback, setFeedback] = useState('');
  const [actionDone, setActionDone] = useState<'approved' | 'revision' | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Review Work Deliverable"
        description="Inspect submitted deliverables, confirm satisfaction to release escrow, or submit revision feedback."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', to: '/provider/tasks' },
          { label: 'Review Submission', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2 mb-1">
            <Badge variant="primary" size="sm">
              Revision #1
            </Badge>
            <Badge variant="warning" size="sm">
              UNDER REVIEW
            </Badge>
          </div>
          <CardTitle>Deliverable Inspection Panel</CardTitle>
          <CardDescription>
            Carefully verify deliverable completeness before releasing balance reservations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {actionDone ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-950">
                {actionDone === 'approved'
                  ? 'Deliverable Approved & Payment Released!'
                  : 'Revision Request Dispatched!'}
              </h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                {actionDone === 'approved'
                  ? 'The balanced ledger disbursement has completed and the student has been credited.'
                  : 'The student has received your revision feedback notes and will resubmit.'}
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
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-brand-navy">Student Submission Notes:</span>
                <p className="text-slate-600">
                  "Completed full Next.js responsive landing page according to brief requirements.
                  Vercel deployment preview and source code repository attached."
                </p>
              </div>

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
                  onClick={() => setActionDone('revision')}
                  leftIcon={<AlertTriangle className="h-4 w-4" />}
                >
                  Request Revisions
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setActionDone('approved')}
                  rightIcon={<Sparkles className="h-4 w-4" />}
                >
                  Approve Deliverable & Release Funds
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
