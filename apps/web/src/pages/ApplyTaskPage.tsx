import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ShieldCheck } from 'lucide-react';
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
} from '../components/ui';

export const ApplyTaskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [pitch, setPitch] = useState('');
  const [rate, setRate] = useState('180');
  const [days, setDays] = useState('3');
  const [agreedToConduct, setAgreedToConduct] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Apply for Task Opportunity"
        description="Submit your pitch, confirm your proposed delivery timeline, and pitch your qualifications."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', to: '/tasks' },
          { label: 'Task Details', to: `/tasks/${id || 'sample'}` },
          { label: 'Submit Application', current: true },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Proposal Pitch & Availability</CardTitle>
          <CardDescription>
            The task provider will review your pitch, past academic experience, and portfolio links.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                helperText="Must be greater than $0.00."
              >
                <Input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  min="1"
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
                <Link to={`/tasks/${id || 'sample'}`}>
                  <Button variant="ghost" size="md">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!agreedToConduct}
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
