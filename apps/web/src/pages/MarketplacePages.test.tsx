import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { FindTasksPage } from './FindTasksPage';
import { TaskDetailsPage } from './TaskDetailsPage';
import { ApplyTaskPage } from './ApplyTaskPage';
import { MyApplicationsPage } from './MyApplicationsPage';
import { AssignedTasksPage } from './AssignedTasksPage';
import { SubmitWorkPage } from './SubmitWorkPage';
import { PostTaskPage } from './PostTaskPage';
import { ProviderTasksPage } from './ProviderTasksPage';
import { TaskApplicantsPage } from './TaskApplicantsPage';
import { ReviewSubmissionPage } from './ReviewSubmissionPage';
import { marketplaceService } from '../services/marketplaceService';
import {
  TaskDTO,
  TaskType,
  TaskStatus,
  ApplicationDTO,
  ApplicationStatus,
  TaskAssignmentDTO,
  AssignmentStatus,
  WorkSubmissionDTO,
  SubmissionStatus,
} from '@campusconnect/shared';

const mockTask: TaskDTO = {
  id: 'task-101',
  title: 'Data Analysis in Python',
  slug: 'data-analysis-in-python',
  description: 'Clean survey CSV dataset and create charts for research report.',
  deliverablesDescription: 'Python script, cleaned CSV, and 3 visualization charts.',
  categoryId: 'cat-1',
  providerId: 'provider-1',
  budget: 150,
  taskType: TaskType.REMOTE,
  deadline: '2026-12-31T00:00:00.000Z',
  status: TaskStatus.OPEN,
  maxRevisions: 2,
  maxApplicants: 5,
  isFeatured: false,
  skills: ['Python', 'Pandas'],
  applicantCount: 1,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
  provider: {
    id: 'provider-1',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@university.edu',
    universityName: 'Tech University',
    isStudentVerified: true,
  },
  category: {
    id: 'cat-1',
    name: 'Data Science',
    slug: 'data-science',
    isActive: true,
  },
};

const mockApplication: ApplicationDTO = {
  id: 'app-101',
  taskId: 'task-101',
  seekerId: 'seeker-1',
  coverNote:
    'I have extensive experience with pandas, data cleaning, and matplotlib visualization.',
  proposedRate: 150,
  estimatedDays: 3,
  status: ApplicationStatus.PENDING,
  createdAt: '2026-11-02T00:00:00.000Z',
  updatedAt: '2026-11-02T00:00:00.000Z',
  task: mockTask,
  seeker: {
    id: 'seeker-1',
    firstName: 'Jordan',
    lastName: 'Rivera',
    email: 'jordan@university.edu',
    universityName: 'Tech University',
    isStudentVerified: true,
    skills: ['Python', 'Pandas'],
  },
};

const mockSubmission: WorkSubmissionDTO = {
  id: 'sub-101',
  assignmentId: 'asgn-101',
  revisionNumber: 0,
  submissionNotes: 'Completed Jupyter notebook with visualizations and summary markdown report.',
  externalLinks: ['https://github.com/campus/research-data'],
  status: SubmissionStatus.SUBMITTED,
  submittedAt: '2026-11-03T00:00:00.000Z',
};

const mockAssignment: TaskAssignmentDTO = {
  id: 'asgn-101',
  taskId: 'task-101',
  seekerId: 'seeker-1',
  applicationId: 'app-101',
  agreedAmount: 150,
  status: AssignmentStatus.ACTIVE,
  assignedAt: '2026-11-02T00:00:00.000Z',
  dueDate: '2026-12-31T00:00:00.000Z',
  task: mockTask,
  seeker: {
    id: 'seeker-1',
    firstName: 'Jordan',
    lastName: 'Rivera',
    email: 'jordan@university.edu',
    isStudentVerified: true,
  },
  submissions: [mockSubmission],
};

describe('Marketplace Frontend Pages Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    if (typeof window !== 'undefined') {
      vi.spyOn(window, 'confirm').mockReturnValue(true);
    }
    vi.spyOn(marketplaceService, 'getCategories').mockResolvedValue([
      { id: 'cat-1', name: 'Data Science', slug: 'data-science', isActive: true },
      { id: 'cat-2', name: 'Web Dev', slug: 'web-dev', isActive: true },
    ]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('FindTasksPage', () => {
    it('renders tasks list and search bar', async () => {
      vi.spyOn(marketplaceService, 'listTasks').mockResolvedValue({
        success: true,
        data: [mockTask],
        error: null,
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });

      render(
        <MemoryRouter>
          <FindTasksPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Find Tasks Marketplace')).toBeDefined();
      expect(screen.getByPlaceholderText(/Search by keywords/i)).toBeDefined();

      await waitFor(() => {
        expect(screen.getByText('Data Analysis in Python')).toBeDefined();
        expect(screen.getByText('$150.00')).toBeDefined();
      });
    });

    it('renders empty state when no tasks match query', async () => {
      vi.spyOn(marketplaceService, 'listTasks').mockResolvedValue({
        success: true,
        data: [],
        error: null,
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      });

      render(
        <MemoryRouter>
          <FindTasksPage />
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText('No Tasks Found')).toBeDefined();
      });
    });
  });

  describe('TaskDetailsPage', () => {
    it('renders detailed task information and apply CTA', async () => {
      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(mockTask);

      render(
        <MemoryRouter initialEntries={['/tasks/task-101']}>
          <Routes>
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getAllByText('Data Analysis in Python').length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText(/Clean survey CSV dataset/i)).toBeDefined();
        expect(screen.getByText('Apply Now')).toBeDefined();
      });
    });
  });

  describe('ApplyTaskPage', () => {
    it('renders proposal form and validates required proposal text', async () => {
      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(mockTask);

      render(
        <MemoryRouter initialEntries={['/tasks/task-101/apply']}>
          <Routes>
            <Route path="/tasks/:id/apply" element={<ApplyTaskPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Apply for Task Opportunity/i)).toBeDefined();
      });

      // Agree to pledge first so submit button becomes enabled
      const pledgeCheckbox = screen.getByRole('checkbox');
      fireEvent.click(pledgeCheckbox);

      const submitBtn = screen.getByRole('button', { name: /Submit Application/i });
      fireEvent.submit(submitBtn.closest('form')!);

      await waitFor(() => {
        expect(
          screen.getByText(/Proposal pitch must be at least 10 characters long/i),
        ).toBeDefined();
      });
    });

    it('submits application successfully when fields are valid', async () => {
      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(mockTask);
      const applySpy = vi
        .spyOn(marketplaceService, 'applyForTask')
        .mockResolvedValue(mockApplication);

      render(
        <MemoryRouter initialEntries={['/tasks/task-101/apply']}>
          <Routes>
            <Route path="/tasks/:id/apply" element={<ApplyTaskPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Apply for Task Opportunity/i)).toBeDefined();
      });

      const pitchInput = screen.getByPlaceholderText(/Explain why you are an ideal fit/i);
      fireEvent.change(pitchInput, {
        target: {
          value: 'Here is my thorough application proposal for this Python data analysis project.',
        },
      });

      const pledgeCheckbox = screen.getByRole('checkbox');
      fireEvent.click(pledgeCheckbox);

      const submitBtn = screen.getByRole('button', { name: /Submit Application/i });
      fireEvent.submit(submitBtn.closest('form')!);

      await waitFor(() => {
        expect(applySpy).toHaveBeenCalledWith(
          'task-101',
          expect.objectContaining({
            coverNote:
              'Here is my thorough application proposal for this Python data analysis project.',
          }),
        );
      });
    });
  });

  describe('MyApplicationsPage', () => {
    it('renders applications and filter tabs', async () => {
      vi.spyOn(marketplaceService, 'getMyApplications').mockResolvedValue([mockApplication]);

      render(
        <MemoryRouter>
          <MyApplicationsPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('My Task Applications')).toBeDefined();

      await waitFor(() => {
        expect(screen.getByText('Data Analysis in Python')).toBeDefined();
        expect(screen.getByText(/extensive experience with pandas/i)).toBeDefined();
      });
    });
  });

  describe('AssignedTasksPage', () => {
    it('renders assigned contracts and deliverable upload links', async () => {
      vi.spyOn(marketplaceService, 'getMyAssignments').mockResolvedValue([mockAssignment]);

      render(
        <MemoryRouter>
          <AssignedTasksPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Assigned Work Contracts')).toBeDefined();

      await waitFor(() => {
        expect(screen.getByText('Data Analysis in Python')).toBeDefined();
        expect(screen.getByText('Submit Work')).toBeDefined();
      });
    });
  });

  describe('SubmitWorkPage', () => {
    it('renders submission form and requires deliverable notes', async () => {
      vi.spyOn(marketplaceService, 'getAssignmentDetails').mockResolvedValue(mockAssignment);

      render(
        <MemoryRouter initialEntries={['/tasks/asgn-101/submit']}>
          <Routes>
            <Route path="/tasks/:id/submit" element={<SubmitWorkPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Submit Work Deliverable/i)).toBeDefined();
      });

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      const submitBtn = screen.getByRole('button', { name: /Submit for Provider Review/i });
      fireEvent.submit(submitBtn.closest('form')!);

      await waitFor(() => {
        expect(
          screen.getByText(
            /Submission notes must be at least 10 characters describing your deliverables/i,
          ),
        ).toBeDefined();
      });
    });

    it('submits deliverable successfully with notes and confirmation', async () => {
      vi.spyOn(marketplaceService, 'getAssignmentDetails').mockResolvedValue(mockAssignment);
      const submitSpy = vi
        .spyOn(marketplaceService, 'submitWork')
        .mockResolvedValue(mockSubmission);

      render(
        <MemoryRouter initialEntries={['/tasks/asgn-101/submit']}>
          <Routes>
            <Route path="/tasks/:id/submit" element={<SubmitWorkPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Submit Work Deliverable/i)).toBeDefined();
      });

      const textarea = screen.getByPlaceholderText(/Describe your completed work/i);
      fireEvent.change(textarea, {
        target: { value: 'Here is the completed python script and output graphs for review.' },
      });

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      const submitBtn = screen.getByRole('button', { name: /Submit for Provider Review/i });
      fireEvent.submit(submitBtn.closest('form')!);

      await waitFor(() => {
        expect(submitSpy).toHaveBeenCalledWith(
          'asgn-101',
          expect.objectContaining({
            submissionNotes: 'Here is the completed python script and output graphs for review.',
          }),
        );
      });
    });
  });

  describe('PostTaskPage', () => {
    it('renders multi-step task creation wizard and advances steps', async () => {
      render(
        <MemoryRouter>
          <PostTaskPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Post a Task Opportunity')).toBeDefined();
      expect(screen.getByText('1. Basics & Scope')).toBeDefined();

      const titleInput = screen.getByPlaceholderText(/CS106B Algorithm Problem Set/i);
      fireEvent.change(titleInput, { target: { value: 'Frontend UI Redesign in Tailwind' } });

      const descInput = screen.getByPlaceholderText(/Describe the problem, context/i);
      fireEvent.change(descInput, {
        target: {
          value: 'Provide a comprehensive responsive redesign for mobile and desktop views.',
        },
      });

      const nextBtn = screen.getByRole('button', { name: /Next Step/i });
      fireEvent.submit(nextBtn.closest('form')!);

      await waitFor(() => {
        expect(screen.getByText('2. Budget & Timeline')).toBeDefined();
      });
    });
  });

  describe('ProviderTasksPage', () => {
    it('renders provider posted tasks and tabs with count', async () => {
      vi.spyOn(marketplaceService, 'getMyPostedTasks').mockResolvedValue([mockTask]);

      render(
        <MemoryRouter>
          <ProviderTasksPage />
        </MemoryRouter>,
      );

      expect(screen.getAllByText('My Posted Tasks').length).toBeGreaterThanOrEqual(1);

      await waitFor(() => {
        expect(screen.getByText('Data Analysis in Python')).toBeDefined();
        expect(screen.getByText('All Tasks (1)')).toBeDefined();
      });
    });
  });

  describe('TaskApplicantsPage', () => {
    it('renders candidate proposals and accept/decline buttons', async () => {
      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(mockTask);
      vi.spyOn(marketplaceService, 'getTaskApplicants').mockResolvedValue([mockApplication]);

      render(
        <MemoryRouter initialEntries={['/tasks/task-101/applicants']}>
          <Routes>
            <Route path="/tasks/:id/applicants" element={<TaskApplicantsPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Applicants: Data Analysis in Python/i)).toBeDefined();
        expect(screen.getByText('Jordan Rivera')).toBeDefined();
        expect(screen.getByRole('button', { name: /Accept & Assign/i })).toBeDefined();
        expect(screen.getByRole('button', { name: /^Decline$/ })).toBeDefined();
      });
    });

    it('accepts an application when clicking Accept Proposal', async () => {
      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(mockTask);
      vi.spyOn(marketplaceService, 'getTaskApplicants').mockResolvedValue([mockApplication]);
      const acceptSpy = vi
        .spyOn(marketplaceService, 'acceptApplication')
        .mockResolvedValue(mockAssignment);

      render(
        <MemoryRouter initialEntries={['/tasks/task-101/applicants']}>
          <Routes>
            <Route path="/tasks/:id/applicants" element={<TaskApplicantsPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Accept & Assign/i })).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Accept & Assign/i }));

      await waitFor(() => {
        expect(acceptSpy).toHaveBeenCalledWith('app-101');
      });
    });
  });

  describe('ReviewSubmissionPage', () => {
    it('renders deliverable review and triggers approve submission', async () => {
      const taskWithSub: TaskDTO = {
        ...mockTask,
        status: TaskStatus.UNDER_REVIEW,
        assignment: {
          ...mockAssignment,
          status: AssignmentStatus.SUBMITTED,
          submissions: [mockSubmission],
        },
      };

      vi.spyOn(marketplaceService, 'getTaskById').mockResolvedValue(taskWithSub);
      const reviewSpy = vi.spyOn(marketplaceService, 'reviewSubmission').mockResolvedValue({
        submission: { ...mockSubmission, status: SubmissionStatus.APPROVED },
        taskStatus: TaskStatus.PAYMENT_PENDING,
      });

      render(
        <MemoryRouter initialEntries={['/tasks/task-101/review-submission']}>
          <Routes>
            <Route path="/tasks/:id/review-submission" element={<ReviewSubmissionPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Review Work Deliverable/i)).toBeDefined();
        expect(screen.getByText(/Completed Jupyter notebook/i)).toBeDefined();
        expect(screen.getByRole('button', { name: /Approve Deliverable/i })).toBeDefined();
        expect(screen.getByRole('button', { name: /Request Revisions/i })).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Approve Deliverable/i }));

      await waitFor(() => {
        expect(reviewSpy).toHaveBeenCalledWith(
          'sub-101',
          expect.objectContaining({ action: 'APPROVE' }),
        );
      });
    });
  });
});
