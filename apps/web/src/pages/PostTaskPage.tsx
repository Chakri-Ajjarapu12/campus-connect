import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  PageHeader,
  Button,
  Card,
  CardContent,
  FormField,
  Input,
  Textarea,
  Select,
} from '../components/ui';

export const PostTaskPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('academic-tutoring');
  const [taskType, setTaskType] = useState('REMOTE');
  const [budget, setBudget] = useState('75.00');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      setPublished(true);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title="Post a Task Opportunity"
        description="Create a task opportunity to connect with verified student talent across your university."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'Post a Task', current: true },
        ]}
      />

      {/* Step Progress Indicators */}
      <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
        <div
          className={`p-2.5 rounded-xl border text-center transition-colors ${
            currentStep === 1
              ? 'bg-brand-ice border-brand-blue text-brand-blue font-bold'
              : currentStep > 1
                ? 'bg-slate-50 border-slate-200 text-slate-500'
                : 'bg-white border-slate-200 text-slate-400'
          }`}
        >
          1. Basics & Scope
        </div>
        <div
          className={`p-2.5 rounded-xl border text-center transition-colors ${
            currentStep === 2
              ? 'bg-brand-ice border-brand-blue text-brand-blue font-bold'
              : currentStep > 2
                ? 'bg-slate-50 border-slate-200 text-slate-500'
                : 'bg-white border-slate-200 text-slate-400'
          }`}
        >
          2. Budget & Timeline
        </div>
        <div
          className={`p-2.5 rounded-xl border text-center transition-colors ${
            currentStep === 3
              ? 'bg-brand-ice border-brand-blue text-brand-blue font-bold'
              : 'bg-white border-slate-200 text-slate-400'
          }`}
        >
          3. Preview & Publish
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {published ? (
            <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-emerald-950">Task Published to Marketplace!</h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                Your listing is now open for proposals. When students apply, their pitches will
                appear in your provider dashboard.
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <Link to="/provider/tasks">
                  <Button variant="primary" size="sm">
                    View My Posted Tasks
                  </Button>
                </Link>
                <Link to="/dashboard/provider">
                  <Button variant="outline" size="sm">
                    Return to Provider Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleNext} className="space-y-5">
              {currentStep === 1 && (
                <>
                  <FormField
                    label="Task Title"
                    required
                    helperText="Provide a clear, specific title describing the goal."
                  >
                    <Input
                      placeholder="e.g., CS106B Algorithm Problem Set Peer Tutoring"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </FormField>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Marketplace Category" required>
                      <Select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        options={[
                          { value: 'academic-tutoring', label: 'Academic & Tutoring' },
                          { value: 'web-development', label: 'Web Development' },
                          { value: 'graphic-design', label: 'Graphic Design' },
                          { value: 'research-assistance', label: 'Research Assistance' },
                          { value: 'data-entry', label: 'Data Entry & Analysis' },
                          { value: 'campus-errands', label: 'Campus Errands' },
                        ]}
                      />
                    </FormField>

                    <FormField label="Task Type" required>
                      <Select
                        value={taskType}
                        onChange={(e) => setTaskType(e.target.value)}
                        options={[
                          { value: 'REMOTE', label: 'Remote / Virtual' },
                          { value: 'ON_CAMPUS', label: 'On Campus (In-Person)' },
                          { value: 'HYBRID', label: 'Hybrid' },
                        ]}
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="Detailed Description & Requirements"
                    required
                    helperText="Specify deliverables, milestones, and required skillsets."
                  >
                    <Textarea
                      rows={5}
                      placeholder="Explain what needs to be accomplished, reference files needed, and expectations..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </FormField>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <FormField
                    label="Task Budget ($ USD)"
                    required
                    helperText="Total compensation. Held in guaranteed balance reservation upon applicant acceptance."
                  >
                    <Input
                      type="number"
                      min="5"
                      step="1"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      required
                    />
                  </FormField>

                  <FormField
                    label="Completion Deadline"
                    required
                    helperText="Date by which final deliverables must be submitted."
                  >
                    <Input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      required
                    />
                  </FormField>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                    <p className="font-semibold text-brand-navy">Balance Reservation Notice</p>
                    <p>
                      CampusConnect encumbers funds in a double-entry ledger account prior to task
                      kickoff, ensuring guaranteed student compensation upon deliverable approval.
                    </p>
                  </div>
                </>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-brand-navy">Review Task Summary</h4>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Title:</span>
                      <span className="font-semibold text-brand-navy">
                        {title || 'CS106B Algorithm Problem Set Peer Tutoring'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Category:</span>
                      <span className="font-semibold text-brand-navy">{category}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Type:</span>
                      <span className="font-semibold text-brand-navy">{taskType}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Budget:</span>
                      <span className="font-bold text-brand-blue">${budget}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                {currentStep > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    leftIcon={<ArrowLeft className="h-4 w-4" />}
                    onClick={() => setCurrentStep(currentStep - 1)}
                  >
                    Back
                  </Button>
                ) : (
                  <div />
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  rightIcon={
                    currentStep === 3 ? (
                      <Sparkles className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )
                  }
                >
                  {currentStep === 3 ? 'Publish Listing' : 'Next Step'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
