import crypto from 'crypto';
import {
  TaskDTO,
  TaskCategoryDTO,
  TaskQueryFilters,
  ApplicationDTO,
  TaskAssignmentDTO,
  WorkSubmissionDTO,
  ReviewSubmissionDTO,
  PaginatedResult,
  TaskStatus,
  ApplicationStatus,
  AssignmentStatus,
  SubmissionStatus,
  TaskType,
} from '@campusconnect/shared';
import {
  IMarketplaceRepository,
  CreateTaskEntityData,
  UpdateTaskEntityData,
  CreateApplicationEntityData,
  CreateSubmissionEntityData,
} from '../contracts/IMarketplaceRepository';
import { NotFoundError, BadRequestError } from '../../errors/AppError';

export class InMemoryMarketplaceRepository implements IMarketplaceRepository {
  private categories: Map<string, TaskCategoryDTO> = new Map();
  private tasks: Map<string, TaskDTO> = new Map();
  private applications: Map<string, ApplicationDTO> = new Map();
  private assignments: Map<string, TaskAssignmentDTO> = new Map();
  private submissions: Map<string, WorkSubmissionDTO> = new Map();

  constructor() {
    this.seedDefaultCategories();
  }

  private seedDefaultCategories(): void {
    const defaultCats: TaskCategoryDTO[] = [
      {
        id: 'cat-tutoring-01',
        name: 'Academic Tutoring & Exam Prep',
        slug: 'academic-tutoring',
        description: 'Peer tutoring, exam preparation, and study guidance',
        iconName: 'BookOpen',
        isActive: true,
      },
      {
        id: 'cat-webdev-02',
        name: 'Web & Software Development',
        slug: 'web-development',
        description: 'Frontend, backend, mobile apps, and scripts',
        iconName: 'Code',
        isActive: true,
      },
      {
        id: 'cat-design-03',
        name: 'Graphic Design & Creative Arts',
        slug: 'graphic-design',
        description: 'Logos, flyers, UI mockups, and presentations',
        iconName: 'Palette',
        isActive: true,
      },
      {
        id: 'cat-research-04',
        name: 'Research & Data Analysis',
        slug: 'research-assistance',
        description: 'Survey collection, data cleaning, and literature reviews',
        iconName: 'BarChart2',
        isActive: true,
      },
      {
        id: 'cat-writing-05',
        name: 'Writing, Proofreading & Editing',
        slug: 'writing-and-editing',
        description: 'Essay proofreading, resume reviews, and copywriting',
        iconName: 'FileText',
        isActive: true,
      },
      {
        id: 'cat-errands-06',
        name: 'Campus Errands & Event Logistics',
        slug: 'campus-errands',
        description: 'Event setup, campus deliveries, and lab assistance',
        iconName: 'Truck',
        isActive: true,
      },
      {
        id: 'cat-dataentry-07',
        name: 'Data Entry & Administrative Support',
        slug: 'data-entry',
        description: 'Spreadsheet organization, transcription, and indexing',
        iconName: 'Database',
        isActive: true,
      },
    ];

    for (const cat of defaultCats) {
      this.categories.set(cat.id, cat);
    }
  }

  public clearMemory(): void {
    this.tasks.clear();
    this.applications.clear();
    this.assignments.clear();
    this.submissions.clear();
    this.categories.clear();
    this.seedDefaultCategories();
  }

  // Categories
  async listCategories(): Promise<TaskCategoryDTO[]> {
    return Array.from(this.categories.values()).filter((c) => c.isActive);
  }

  async findCategoryByIdOrSlug(idOrSlug: string): Promise<TaskCategoryDTO | null> {
    for (const cat of this.categories.values()) {
      if (cat.id === idOrSlug || cat.slug === idOrSlug) {
        return cat;
      }
    }
    return null;
  }

  // Tasks
  async createTask(data: CreateTaskEntityData): Promise<TaskDTO> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const category = await this.findCategoryByIdOrSlug(data.categoryId);

    const newTask: TaskDTO = {
      id,
      providerId: data.providerId,
      provider: {
        id: data.providerId,
        email: 'provider@campusconnect.internal',
        firstName: 'Task',
        lastName: 'Provider',
        isStudentVerified: true,
        universityName: 'Stanford University',
      },
      categoryId: category ? category.id : data.categoryId,
      category: category || undefined,
      title: data.title.trim(),
      slug: data.slug,
      description: data.description.trim(),
      deliverablesDescription: data.deliverablesDescription?.trim() || null,
      budget: Number(data.budget),
      taskType: data.taskType || TaskType.REMOTE,
      location: data.location?.trim() || null,
      deadline: new Date(data.deadline).toISOString(),
      status: data.status || TaskStatus.OPEN,
      maxRevisions: data.maxRevisions || 3,
      maxApplicants: data.maxApplicants || 25,
      isFeatured: false,
      skills: data.skills || [],
      applicantCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(id, newTask);
    return newTask;
  }

  async findTaskById(id: string): Promise<TaskDTO | null> {
    const task = this.tasks.get(id);
    if (!task) return null;

    let applicantCount = 0;
    for (const app of this.applications.values()) {
      if (app.taskId === id) applicantCount++;
    }

    let assignment: TaskAssignmentDTO | undefined;
    for (const asgn of this.assignments.values()) {
      if (asgn.taskId === id) {
        assignment = asgn;
        break;
      }
    }

    return {
      ...task,
      applicantCount,
      assignment: assignment ? { ...assignment, task: undefined } : undefined,
    };
  }

  async findTaskBySlug(slug: string): Promise<TaskDTO | null> {
    for (const task of this.tasks.values()) {
      if (task.slug === slug) {
        return this.findTaskById(task.id);
      }
    }
    return null;
  }

  async updateTask(id: string, data: UpdateTaskEntityData): Promise<TaskDTO> {
    const existing = await this.findTaskById(id);
    if (!existing) {
      throw new NotFoundError('Task not found');
    }

    let category = existing.category;
    if (data.categoryId && data.categoryId !== existing.categoryId) {
      category = (await this.findCategoryByIdOrSlug(data.categoryId)) || category;
    }

    const updated: TaskDTO = {
      ...existing,
      title: data.title ? data.title.trim() : existing.title,
      description: data.description ? data.description.trim() : existing.description,
      deliverablesDescription:
        data.deliverablesDescription !== undefined
          ? data.deliverablesDescription
          : existing.deliverablesDescription,
      budget: data.budget !== undefined ? Number(data.budget) : existing.budget,
      taskType: data.taskType || existing.taskType,
      location: data.location !== undefined ? data.location : existing.location,
      deadline: data.deadline ? new Date(data.deadline).toISOString() : existing.deadline,
      maxRevisions: data.maxRevisions !== undefined ? data.maxRevisions : existing.maxRevisions,
      maxApplicants: data.maxApplicants !== undefined ? data.maxApplicants : existing.maxApplicants,
      skills: data.skills || existing.skills,
      status: data.status || existing.status,
      categoryId: category ? category.id : existing.categoryId,
      category,
      updatedAt: new Date().toISOString(),
    };

    this.tasks.set(id, updated);
    return updated;
  }

  async listTasks(filters: TaskQueryFilters): Promise<PaginatedResult<TaskDTO>> {
    let result = Array.from(this.tasks.values());

    // Filter by status (default to OPEN if not explicitly filtered)
    if (filters.status) {
      result = result.filter((t) => t.status === filters.status);
    } else if (!filters.providerId) {
      // By default for marketplace browsing, only show OPEN tasks
      result = result.filter((t) => t.status === TaskStatus.OPEN);
    }

    // Filter by provider
    if (filters.providerId) {
      result = result.filter((t) => t.providerId === filters.providerId);
    }

    // Filter by category
    if (filters.categoryId) {
      result = result.filter(
        (t) => t.categoryId === filters.categoryId || t.category?.slug === filters.categoryId,
      );
    }
    if (filters.categorySlug) {
      result = result.filter((t) => t.category?.slug === filters.categorySlug);
    }

    // Filter by task type
    if (filters.taskType && filters.taskType !== 'ALL') {
      result = result.filter((t) => t.taskType === filters.taskType);
    }

    // Filter by budget range
    if (filters.minBudget !== undefined) {
      result = result.filter((t) => t.budget >= Number(filters.minBudget));
    }
    if (filters.maxBudget !== undefined) {
      result = result.filter((t) => t.budget <= Number(filters.maxBudget));
    }

    // Filter by search keyword
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.skills.some((s) => s.toLowerCase().includes(q)),
      );
    }

    // Sort
    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'desc';
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'deadline') {
        comparison = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      } else if (sortBy === 'budget') {
        comparison = a.budget - b.budget;
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 20));
    const total = result.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const offset = (page - 1) * limit;
    const paginatedItems = result.slice(offset, offset + limit);

    return {
      items: paginatedItems,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  async findTasksByProvider(providerId: string): Promise<TaskDTO[]> {
    return Array.from(this.tasks.values())
      .filter((t) => t.providerId === providerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<TaskDTO> {
    const task = await this.findTaskById(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    task.status = status;
    task.updatedAt = new Date().toISOString();
    this.tasks.set(id, task);
    return task;
  }

  // Applications
  async createApplication(data: CreateApplicationEntityData): Promise<ApplicationDTO> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const task = await this.findTaskById(data.taskId);
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    const newApp: ApplicationDTO = {
      id,
      taskId: data.taskId,
      task,
      seekerId: data.seekerId,
      seeker: {
        id: data.seekerId,
        email: 'seeker@campusconnect.internal',
        firstName: 'Work',
        lastName: 'Seeker',
        isStudentVerified: true,
        universityName: 'Stanford University',
        skills: data.skills || [],
      },
      coverNote: data.coverNote?.trim() || null,
      proposedRate: data.proposedRate ? Number(data.proposedRate) : null,
      estimatedDays: data.estimatedDays ? Number(data.estimatedDays) : null,
      status: ApplicationStatus.PENDING,
      createdAt: now,
      updatedAt: now,
    };

    this.applications.set(id, newApp);

    // Update applicant count on task
    task.applicantCount += 1;
    this.tasks.set(task.id, task);

    return newApp;
  }

  async findApplicationById(id: string): Promise<ApplicationDTO | null> {
    const app = this.applications.get(id);
    if (!app) return null;
    const task = this.tasks.get(app.taskId);
    return {
      ...app,
      task: task ? { ...task, assignment: undefined } : undefined,
    };
  }

  async findApplicationByTaskAndSeeker(
    taskId: string,
    seekerId: string,
  ): Promise<ApplicationDTO | null> {
    for (const app of this.applications.values()) {
      if (app.taskId === taskId && app.seekerId === seekerId) {
        return this.findApplicationById(app.id);
      }
    }
    return null;
  }

  async findApplicationsByTask(taskId: string): Promise<ApplicationDTO[]> {
    return Array.from(this.applications.values())
      .filter((a) => a.taskId === taskId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async findApplicationsBySeeker(seekerId: string): Promise<ApplicationDTO[]> {
    const results = Array.from(this.applications.values()).filter((a) => a.seekerId === seekerId);
    return results.map((app) => {
      const task = this.tasks.get(app.taskId);
      return {
        ...app,
        task: task ? { ...task, assignment: undefined } : undefined,
      };
    });
  }

  async updateApplicationStatus(id: string, status: ApplicationStatus): Promise<ApplicationDTO> {
    const app = await this.findApplicationById(id);
    if (!app) {
      throw new NotFoundError('Application not found');
    }
    app.status = status;
    app.updatedAt = new Date().toISOString();
    this.applications.set(id, app);
    return app;
  }

  // Assignments & Atomic Application Acceptance
  async acceptApplicationAndAssign(
    applicationId: string,
    taskId: string,
    seekerId: string,
    agreedAmount: number,
    dueDate: Date,
  ): Promise<TaskAssignmentDTO> {
    const app = await this.findApplicationById(applicationId);
    if (!app) throw new NotFoundError('Application not found');
    const task = await this.findTaskById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    // Atomic transaction simulation:
    // 1. Mark accepted application
    app.status = ApplicationStatus.ACCEPTED;
    app.updatedAt = new Date().toISOString();
    this.applications.set(applicationId, app);

    // 2. Mark other pending applications as REJECTED
    for (const otherApp of this.applications.values()) {
      if (otherApp.taskId === taskId && otherApp.id !== applicationId) {
        if (
          otherApp.status === ApplicationStatus.PENDING ||
          otherApp.status === ApplicationStatus.SHORTLISTED
        ) {
          otherApp.status = ApplicationStatus.REJECTED;
          otherApp.updatedAt = new Date().toISOString();
          this.applications.set(otherApp.id, otherApp);
        }
      }
    }

    // 3. Create TaskAssignment
    const assignmentId = crypto.randomUUID();
    const now = new Date().toISOString();
    const cleanTask: TaskDTO = { ...task, assignment: undefined };
    const assignment: TaskAssignmentDTO = {
      id: assignmentId,
      taskId,
      task: cleanTask,
      applicationId,
      seekerId,
      seeker: app.seeker,
      agreedAmount,
      assignedAt: now,
      dueDate: dueDate.toISOString(),
      completedAt: null,
      status: AssignmentStatus.ACTIVE,
      submissions: [],
    };
    this.assignments.set(assignmentId, assignment);

    // 4. Update Task status to ASSIGNED
    const cleanAssignment: TaskAssignmentDTO = { ...assignment, task: undefined };
    task.status = TaskStatus.ASSIGNED;
    task.assignment = cleanAssignment;
    task.updatedAt = now;
    this.tasks.set(taskId, task);

    return assignment;
  }

  async findAssignmentById(id: string): Promise<TaskAssignmentDTO | null> {
    const assignment = this.assignments.get(id);
    if (!assignment) return null;
    const task = this.tasks.get(assignment.taskId);
    const submissions = await this.findSubmissionsByAssignment(id);
    return {
      ...assignment,
      task: task ? { ...task, assignment: undefined } : undefined,
      submissions,
    };
  }

  async findAssignmentByTaskId(taskId: string): Promise<TaskAssignmentDTO | null> {
    for (const assignment of this.assignments.values()) {
      if (assignment.taskId === taskId) {
        return this.findAssignmentById(assignment.id);
      }
    }
    return null;
  }

  async findAssignmentsBySeeker(seekerId: string): Promise<TaskAssignmentDTO[]> {
    const list = Array.from(this.assignments.values()).filter((a) => a.seekerId === seekerId);
    return Promise.all(
      list.map(async (assignment) => {
        const full = await this.findAssignmentById(assignment.id);
        return full || assignment;
      }),
    );
  }

  async updateAssignmentStatus(
    id: string,
    status: AssignmentStatus,
    completedAt?: Date,
  ): Promise<TaskAssignmentDTO> {
    const assignment = await this.findAssignmentById(id);
    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }
    assignment.status = status;
    if (completedAt) {
      assignment.completedAt = completedAt.toISOString();
    }
    this.assignments.set(id, assignment);
    return assignment;
  }

  // Submissions & Atomic Review Workflows
  async submitWork(
    assignmentId: string,
    taskId: string,
    data: CreateSubmissionEntityData,
  ): Promise<WorkSubmissionDTO> {
    const assignment = await this.findAssignmentById(assignmentId);
    if (!assignment) throw new NotFoundError('Assignment not found');
    const task = await this.findTaskById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const existingSubmissions = await this.findSubmissionsByAssignment(assignmentId);
    const revisionNumber = existingSubmissions.length + 1;

    if (revisionNumber > task.maxRevisions) {
      throw new BadRequestError(
        `Maximum revision limit of ${task.maxRevisions} has been reached for this task`,
        'MAX_REVISIONS_EXCEEDED',
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const submission: WorkSubmissionDTO = {
      id,
      assignmentId,
      revisionNumber,
      submissionNotes: data.submissionNotes.trim(),
      externalLinks: data.externalLinks || [],
      attachments: (data.attachments || []).map((att) => ({
        id: crypto.randomUUID(),
        fileName: att.fileName,
        fileUrl: att.fileUrl,
        fileSizeBytes: att.fileSizeBytes,
        mimeType: att.mimeType,
      })),
      status: SubmissionStatus.SUBMITTED,
      feedbackNotes: null,
      submittedAt: now,
      reviewedAt: null,
    };

    this.submissions.set(id, submission);

    // Update assignment status to SUBMITTED
    assignment.status = AssignmentStatus.SUBMITTED;
    this.assignments.set(assignmentId, assignment);

    // Update task status to UNDER_REVIEW
    task.status = TaskStatus.UNDER_REVIEW;
    task.updatedAt = now;
    this.tasks.set(taskId, task);

    return submission;
  }

  async findSubmissionById(id: string): Promise<WorkSubmissionDTO | null> {
    return this.submissions.get(id) || null;
  }

  async findSubmissionsByAssignment(assignmentId: string): Promise<WorkSubmissionDTO[]> {
    return Array.from(this.submissions.values())
      .filter((s) => s.assignmentId === assignmentId)
      .sort((a, b) => b.revisionNumber - a.revisionNumber);
  }

  async reviewSubmission(
    submissionId: string,
    assignmentId: string,
    taskId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }> {
    const submission = await this.findSubmissionById(submissionId);
    if (!submission) throw new NotFoundError('Submission not found');
    const assignment = await this.findAssignmentById(assignmentId);
    if (!assignment) throw new NotFoundError('Assignment not found');
    const task = await this.findTaskById(taskId);
    if (!task) throw new NotFoundError('Task not found');

    const now = new Date().toISOString();
    submission.reviewedAt = now;
    submission.feedbackNotes = data.feedbackNotes?.trim() || null;

    let targetTaskStatus: TaskStatus;

    if (data.action === 'APPROVE') {
      submission.status = SubmissionStatus.APPROVED;
      assignment.status = AssignmentStatus.COMPLETED;
      assignment.completedAt = now;
      targetTaskStatus = TaskStatus.PAYMENT_PENDING;
    } else {
      submission.status = SubmissionStatus.REVISION_REQUESTED;
      assignment.status = AssignmentStatus.REVISING;
      targetTaskStatus = TaskStatus.REVISION_REQUESTED;
    }

    this.submissions.set(submissionId, submission);
    this.assignments.set(assignmentId, assignment);

    task.status = targetTaskStatus;
    task.updatedAt = now;
    this.tasks.set(taskId, task);

    return { submission, taskStatus: targetTaskStatus };
  }
}
