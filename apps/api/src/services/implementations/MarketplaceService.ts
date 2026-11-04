import {
  TaskDTO,
  TaskCategoryDTO,
  CreateTaskDTO,
  UpdateTaskDTO,
  TaskQueryFilters,
  ApplicationDTO,
  CreateApplicationDTO,
  TaskAssignmentDTO,
  WorkSubmissionDTO,
  CreateSubmissionDTO,
  ReviewSubmissionDTO,
  PaginatedResult,
  TaskStatus,
  ApplicationStatus,
  AssignmentStatus,
  SubmissionStatus,
} from '@campusconnect/shared';
import { IMarketplaceService } from '../contracts/IMarketplaceService';
import { IMarketplaceRepository } from '../../repositories/contracts/IMarketplaceRepository';
import { resolveMarketplaceRepository } from '../../repositories';
import {
  NotFoundError,
  BadRequestError,
  ForbiddenError,
  ConflictError,
} from '../../errors/AppError';

const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024; // 25 MB limit
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'text/markdown',
  'image/png',
  'image/jpeg',
  'image/webp',
];

export class MarketplaceService implements IMarketplaceService {
  private readonly repo: IMarketplaceRepository;

  constructor(repo: IMarketplaceRepository = resolveMarketplaceRepository()) {
    this.repo = repo;
  }

  private generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 180);
    const suffix = Math.random().toString(36).substring(2, 8);
    return `${base}-${suffix}`;
  }

  // Categories
  async listCategories(): Promise<TaskCategoryDTO[]> {
    return this.repo.listCategories();
  }

  // Tasks
  async createTask(userId: string, data: CreateTaskDTO): Promise<TaskDTO> {
    const category = await this.repo.findCategoryByIdOrSlug(data.categoryId);
    if (!category) {
      throw new BadRequestError('Invalid task category specified', 'INVALID_CATEGORY');
    }

    const deadlineDate = new Date(data.deadline);
    if (isNaN(deadlineDate.getTime()) || deadlineDate.getTime() <= Date.now()) {
      throw new BadRequestError('Task deadline must be a valid future date', 'INVALID_DEADLINE');
    }

    if (data.budget <= 0) {
      throw new BadRequestError('Task budget must be greater than zero', 'INVALID_BUDGET');
    }

    const slug = this.generateSlug(data.title);

    return this.repo.createTask({
      ...data,
      categoryId: category.id,
      providerId: userId,
      slug,
      status: data.status || TaskStatus.OPEN,
    });
  }

  async getTaskDetails(taskId: string): Promise<TaskDTO> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }
    return task;
  }

  async updateTask(taskId: string, userId: string, data: UpdateTaskDTO): Promise<TaskDTO> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== userId) {
      throw new ForbiddenError('Only the task provider can update this task', 'FORBIDDEN');
    }

    const lockedStatuses: TaskStatus[] = [
      TaskStatus.ASSIGNED,
      TaskStatus.IN_PROGRESS,
      TaskStatus.UNDER_REVIEW,
      TaskStatus.PAYMENT_PENDING,
      TaskStatus.COMPLETED,
      TaskStatus.CLOSED,
      TaskStatus.CANCELLED,
    ];

    if (lockedStatuses.includes(task.status)) {
      throw new BadRequestError(
        `Task cannot be edited in its current status (${task.status})`,
        'TASK_LOCKED',
      );
    }

    if (data.deadline) {
      const deadlineDate = new Date(data.deadline);
      if (isNaN(deadlineDate.getTime()) || deadlineDate.getTime() <= Date.now()) {
        throw new BadRequestError('Task deadline must be a valid future date', 'INVALID_DEADLINE');
      }
    }

    if (data.budget !== undefined && data.budget <= 0) {
      throw new BadRequestError('Task budget must be greater than zero', 'INVALID_BUDGET');
    }

    return this.repo.updateTask(taskId, data);
  }

  async publishTask(taskId: string, userId: string): Promise<TaskDTO> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== userId) {
      throw new ForbiddenError('Only the task provider can publish this task', 'FORBIDDEN');
    }

    if (task.status !== TaskStatus.DRAFT) {
      throw new BadRequestError(
        `Only draft tasks can be published (current: ${task.status})`,
        'INVALID_TASK_STATUS',
      );
    }

    return this.repo.updateTaskStatus(taskId, TaskStatus.OPEN);
  }

  async closeTask(taskId: string, userId: string): Promise<TaskDTO> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== userId) {
      throw new ForbiddenError('Only the task provider can close this task', 'FORBIDDEN');
    }

    const nonCloseableStatuses: TaskStatus[] = [
      TaskStatus.ASSIGNED,
      TaskStatus.IN_PROGRESS,
      TaskStatus.UNDER_REVIEW,
      TaskStatus.REVISION_REQUESTED,
      TaskStatus.PAYMENT_PENDING,
    ];

    if (nonCloseableStatuses.includes(task.status)) {
      throw new BadRequestError(
        'Tasks with active assignments or work under review cannot be directly closed',
        'TASK_HAS_ACTIVE_ASSIGNMENT',
      );
    }

    return this.repo.updateTaskStatus(taskId, TaskStatus.CLOSED);
  }

  async listMarketplaceTasks(filters: TaskQueryFilters): Promise<PaginatedResult<TaskDTO>> {
    return this.repo.listTasks(filters);
  }

  async getProviderTasks(providerId: string): Promise<TaskDTO[]> {
    return this.repo.findTasksByProvider(providerId);
  }

  // Applications
  async applyForTask(
    taskId: string,
    seekerId: string,
    data: CreateApplicationDTO,
  ): Promise<ApplicationDTO> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.status !== TaskStatus.OPEN) {
      throw new BadRequestError(
        `Applications are only accepted for open tasks (current: ${task.status})`,
        'TASK_NOT_OPEN',
      );
    }

    if (task.providerId === seekerId) {
      throw new ForbiddenError('You cannot apply to your own task', 'CANNOT_APPLY_OWN_TASK');
    }

    const existingApp = await this.repo.findApplicationByTaskAndSeeker(taskId, seekerId);
    if (existingApp) {
      throw new ConflictError(
        'You have already submitted an application for this task',
        'DUPLICATE_APPLICATION',
      );
    }

    if (task.applicantCount >= task.maxApplicants) {
      throw new BadRequestError(
        'This task has reached its maximum applicant capacity',
        'APPLICATION_LIMIT_REACHED',
      );
    }

    return this.repo.createApplication({
      ...data,
      taskId,
      seekerId,
    });
  }

  async getTaskApplicants(taskId: string, providerId: string): Promise<ApplicationDTO[]> {
    const task = await this.repo.findTaskById(taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== providerId) {
      throw new ForbiddenError(
        'Only the task provider can review applicants for this task',
        'FORBIDDEN',
      );
    }

    return this.repo.findApplicationsByTask(taskId);
  }

  async getMyApplications(seekerId: string): Promise<ApplicationDTO[]> {
    return this.repo.findApplicationsBySeeker(seekerId);
  }

  async getApplicationDetails(applicationId: string, userId: string): Promise<ApplicationDTO> {
    const app = await this.repo.findApplicationById(applicationId);
    if (!app) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }

    const task = await this.repo.findTaskById(app.taskId);
    const isApplicant = app.seekerId === userId;
    const isProvider = task && task.providerId === userId;

    if (!isApplicant && !isProvider) {
      throw new ForbiddenError('You do not have permission to view this application', 'FORBIDDEN');
    }

    return app;
  }

  async acceptApplication(applicationId: string, providerId: string): Promise<TaskAssignmentDTO> {
    const app = await this.repo.findApplicationById(applicationId);
    if (!app) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }

    const task = await this.repo.findTaskById(app.taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== providerId) {
      throw new ForbiddenError(
        'Only the task provider can accept applications for this task',
        'FORBIDDEN',
      );
    }

    if (task.status !== TaskStatus.OPEN) {
      throw new BadRequestError(
        `Task is not open for assignment (current status: ${task.status})`,
        'TASK_NOT_OPEN',
      );
    }

    if (app.seekerId === providerId) {
      throw new ForbiddenError('Cannot accept self as task worker', 'FORBIDDEN');
    }

    const agreedAmount = app.proposedRate ? Number(app.proposedRate) : task.budget;
    const dueDate = new Date(task.deadline);

    return this.repo.acceptApplicationAndAssign(
      applicationId,
      task.id,
      app.seekerId,
      agreedAmount,
      dueDate,
    );
  }

  async rejectApplication(applicationId: string, providerId: string): Promise<ApplicationDTO> {
    const app = await this.repo.findApplicationById(applicationId);
    if (!app) {
      throw new NotFoundError('Application not found', 'APPLICATION_NOT_FOUND');
    }

    const task = await this.repo.findTaskById(app.taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== providerId) {
      throw new ForbiddenError(
        'Only the task provider can reject applications for this task',
        'FORBIDDEN',
      );
    }

    if (app.status !== ApplicationStatus.PENDING && app.status !== ApplicationStatus.SHORTLISTED) {
      throw new BadRequestError(
        `Cannot reject an application with status ${app.status}`,
        'INVALID_APPLICATION_STATUS',
      );
    }

    return this.repo.updateApplicationStatus(applicationId, ApplicationStatus.REJECTED);
  }

  // Assignments & Deliverables
  async getMyAssignments(seekerId: string): Promise<TaskAssignmentDTO[]> {
    return this.repo.findAssignmentsBySeeker(seekerId);
  }

  async getAssignmentDetails(assignmentId: string, userId: string): Promise<TaskAssignmentDTO> {
    const assignment = await this.repo.findAssignmentById(assignmentId);
    if (!assignment) {
      throw new NotFoundError('Assignment not found', 'ASSIGNMENT_NOT_FOUND');
    }

    const isWorker = assignment.seekerId === userId;
    const isProvider = assignment.task && assignment.task.providerId === userId;

    if (!isWorker && !isProvider) {
      throw new ForbiddenError('You do not have access to this assignment', 'FORBIDDEN');
    }

    return assignment;
  }

  async submitWork(
    assignmentId: string,
    seekerId: string,
    data: CreateSubmissionDTO,
  ): Promise<WorkSubmissionDTO> {
    const assignment = await this.repo.findAssignmentById(assignmentId);
    if (!assignment) {
      throw new NotFoundError('Assignment not found', 'ASSIGNMENT_NOT_FOUND');
    }

    if (assignment.seekerId !== seekerId) {
      throw new ForbiddenError('Only the assigned student can submit work', 'FORBIDDEN');
    }

    if (
      assignment.status !== AssignmentStatus.ACTIVE &&
      assignment.status !== AssignmentStatus.REVISING
    ) {
      throw new BadRequestError(
        `Work cannot be submitted for assignment in status: ${assignment.status}`,
        'INVALID_ASSIGNMENT_STATUS',
      );
    }

    // Validate attachments
    if (data.attachments && data.attachments.length > 0) {
      for (const att of data.attachments) {
        if (att.fileSizeBytes > MAX_ATTACHMENT_BYTES) {
          throw new BadRequestError(
            `Attachment "${att.fileName}" exceeds 25MB maximum file size limit`,
            'FILE_TOO_LARGE',
          );
        }
        if (!ALLOWED_MIME_TYPES.includes(att.mimeType)) {
          throw new BadRequestError(
            `File type "${att.mimeType}" is not permitted for submissions`,
            'INVALID_FILE_TYPE',
          );
        }
      }
    }

    const existingSubmissions = await this.repo.findSubmissionsByAssignment(assignmentId);
    const revisionNumber = existingSubmissions.length + 1;

    return this.repo.submitWork(assignmentId, assignment.taskId, {
      ...data,
      assignmentId,
      revisionNumber,
    });
  }

  async reviewSubmission(
    submissionId: string,
    providerId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }> {
    const submission = await this.repo.findSubmissionById(submissionId);
    if (!submission) {
      throw new NotFoundError('Submission not found', 'SUBMISSION_NOT_FOUND');
    }

    const assignment = await this.repo.findAssignmentById(submission.assignmentId);
    if (!assignment) {
      throw new NotFoundError('Assignment not found', 'ASSIGNMENT_NOT_FOUND');
    }

    const task = await this.repo.findTaskById(assignment.taskId);
    if (!task) {
      throw new NotFoundError('Task not found', 'TASK_NOT_FOUND');
    }

    if (task.providerId !== providerId) {
      throw new ForbiddenError('Only the task provider can review work submissions', 'FORBIDDEN');
    }

    if (submission.status !== SubmissionStatus.SUBMITTED) {
      throw new BadRequestError(
        `Submission has already been reviewed (${submission.status})`,
        'SUBMISSION_ALREADY_REVIEWED',
      );
    }

    if (data.action === 'REQUEST_REVISION') {
      if (!data.feedbackNotes || data.feedbackNotes.trim().length < 5) {
        throw new BadRequestError(
          'Detailed feedback notes are required when requesting revisions',
          'FEEDBACK_REQUIRED',
        );
      }
      if (submission.revisionNumber >= task.maxRevisions) {
        throw new BadRequestError(
          `Maximum allowed revisions (${task.maxRevisions}) reached for this task. Please approve work or contact support.`,
          'MAX_REVISIONS_EXCEEDED',
        );
      }
    }

    return this.repo.reviewSubmission(submissionId, assignment.id, task.id, data);
  }
}

export const defaultMarketplaceService = new MarketplaceService();
