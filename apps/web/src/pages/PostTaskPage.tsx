import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { TaskType, TaskCategoryDTO, TaskStatus } from '@campusconnect/shared';
import {
  PageHeader,
  Button,
  Card,
  CardContent,
  FormField,
  Input,
  Textarea,
  Select,
  Alert,
  Spinner,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const PostTaskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [currentStep, setCurrentStep] = useState(1);
  const [categories, setCategories] = useState<TaskCategoryDTO[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('academic-tutoring');
  const [taskType, setTaskType] = useState<TaskType>(TaskType.REMOTE);
  const [budget, setBudget] = useState('75.00');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [skills, setSkills] = useState('');
  const [maxRevisions, setMaxRevisions] = useState('3');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishedTaskId, setPublishedTaskId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // 1. Fetch categories
    marketplaceService
      .getCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0 && !category) {
          setCategory(cats[0]?.slug || '');
        }
      })
      .catch(() => {});

    // 2. If editing, load task data
    if (isEditing && id) {
      marketplaceService
        .getTaskById(id)
        .then((t) => {
          setTitle(t.title);
          setCategory(t.category?.slug || t.categoryId);
          setTaskType(t.taskType);
          setBudget(String(t.budget));
          setDeadline(t.deadline.split('T')[0] || '');
          setDescription(t.description);
          setDeliverables(t.deliverablesDescription || '');
          setSkills(t.skills.join(', '));
          setMaxRevisions(String(t.maxRevisions));
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to load task for editing';
          setErrorMessage(msg);
        })
        .finally(() => setIsLoading(false));
    } else {
      // Set default deadline 7 days in future
      const defaultDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      setDeadline(defaultDate.toISOString().split('T')[0] || '');
      setIsLoading(false);
    }
  }, [id, isEditing]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (currentStep === 1) {
      if (title.trim().length < 5) {
        setErrorMessage('Task title must be at least 5 characters.');
        return;
      }
      if (description.trim().length < 20) {
        setErrorMessage('Task description must be at least 20 characters.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (Number(budget) <= 0) {
        setErrorMessage('Budget must be greater than $0.00.');
        return;
      }
      if (!deadline || new Date(deadline).getTime() <= Date.now()) {
        setErrorMessage('Completion deadline must be a valid future date.');
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      handleSubmitTask();
    }
  };

  const handleSubmitTask = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    const skillsArray = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (isEditing && id) {
        const updated = await marketplaceService.updateTask(id, {
          title: title.trim(),
          categoryId: category,
          description: description.trim(),
          deliverablesDescription: deliverables.trim() || undefined,
          budget: Number(budget),
          taskType,
          deadline: new Date(deadline).toISOString(),
          skills: skillsArray,
          maxRevisions: Number(maxRevisions) || 3,
        });
        setPublishedTaskId(updated.id);
      } else {
        const created = await marketplaceService.createTask({
          title: title.trim(),
          categoryId: category,
          description: description.trim(),
          deliverablesDescription: deliverables.trim() || undefined,
          budget: Number(budget),
          taskType,
          deadline: new Date(deadline).toISOString(),
          skills: skillsArray,
          maxRevisions: Number(maxRevisions) || 3,
          status: TaskStatus.OPEN,
        });
        setPublishedTaskId(created.id);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to publish task to marketplace';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-16 text-center shadow-subtle flex flex-col items-center justify-center space-y-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-slate-600">Loading task wizard...</p>
      </div>
    );
  }

  const categoryOptions =
    categories.length > 0
      ? categories.map((c) => ({ value: c.slug, label: c.name }))
      : [
          { value: 'academic-tutoring', label: 'Academic & Tutoring' },
          { value: 'web-development', label: 'Web Development' },
          { value: 'graphic-design', label: 'Graphic Design' },
          { value: 'research-assistance', label: 'Research Assistance' },
          { value: 'data-entry', label: 'Data Entry & Analysis' },
          { value: 'campus-errands', label: 'Campus Errands' },
        ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left">
      <PageHeader
        title={isEditing ? 'Edit Task Opportunity' : 'Post a Task Opportunity'}
        description="Create a task opportunity to connect with verified student talent across your university."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: isEditing ? 'Edit Task' : 'Post a Task', current: true },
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
          {errorMessage && (
            <div className="mb-5">
              <Alert variant="danger" title="Validation Alert">
                {errorMessage}
              </Alert>
            </div>
          )}

          {publishedTaskId ? (
            <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-emerald-950">
                {isEditing ? 'Task Successfully Updated!' : 'Task Published to Marketplace!'}
              </h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                Your listing is live. When students submit applications, you can review proposals,
                interview candidates, and assign work from your Provider Workspace.
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <Link to={`/tasks/${publishedTaskId}`}>
                  <Button variant="primary" size="sm">
                    View Published Task
                  </Button>
                </Link>
                <Link to="/provider/tasks">
                  <Button variant="outline" size="sm">
                    View My Posted Tasks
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
                    helperText="Provide a clear, specific title describing the goal (min 5 characters)."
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
                        options={categoryOptions}
                      />
                    </FormField>

                    <FormField label="Task Type" required>
                      <Select
                        value={taskType}
                        onChange={(e) => setTaskType(e.target.value as TaskType)}
                        options={[
                          { value: TaskType.REMOTE, label: 'Remote / Virtual' },
                          { value: TaskType.ON_CAMPUS, label: 'On Campus (In-Person)' },
                          { value: TaskType.HYBRID, label: 'Hybrid' },
                        ]}
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="Detailed Scope & Description"
                    required
                    helperText="Explain what needs to be accomplished and expectations (min 20 characters)."
                  >
                    <Textarea
                      rows={5}
                      placeholder="Describe the problem, context, and key milestones..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </FormField>

                  <FormField
                    label="Deliverables Description"
                    helperText="Checklist of final deliverables required for approval."
                  >
                    <Textarea
                      rows={3}
                      placeholder="e.g., GitHub repo link, test report PDF, 2-hour Zoom recording link..."
                      value={deliverables}
                      onChange={(e) => setDeliverables(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="Required Skills (Comma-separated)"
                    helperText="e.g., Python, React, Data Analysis, Figma"
                  >
                    <Input
                      placeholder="React, TypeScript, Figma"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                    />
                  </FormField>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <FormField
                    label="Task Budget ($ USD)"
                    required
                    helperText="Total compensation. Held in balance reservation upon applicant acceptance."
                  >
                    <Input
                      type="number"
                      min="1"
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

                  <FormField
                    label="Maximum Revision Cycles"
                    helperText="Number of feedback revision rounds allowed (default: 3)."
                  >
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={maxRevisions}
                      onChange={(e) => setMaxRevisions(e.target.value)}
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
                      <span className="font-semibold text-brand-navy">{title}</span>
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
                      <span className="font-bold text-brand-blue">
                        ${Number(budget).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Deadline:</span>
                      <span className="font-semibold text-slate-700">{deadline}</span>
                    </div>
                    {skills && (
                      <div className="flex justify-between py-1">
                        <span className="text-slate-500">Skills:</span>
                        <span className="font-semibold text-slate-700">{skills}</span>
                      </div>
                    )}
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
                  isLoading={isSubmitting}
                  rightIcon={
                    currentStep === 3 ? (
                      <Sparkles className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )
                  }
                >
                  {currentStep === 3
                    ? isEditing
                      ? 'Save Changes'
                      : 'Publish Listing'
                    : 'Next Step'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
