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
} from '@campusconnect/shared';

export interface CreateTaskEntityData extends CreateTaskDTO {
  providerId: string;
  slug: string;
}

export type UpdateTaskEntityData = UpdateTaskDTO;

export interface CreateApplicationEntityData extends CreateApplicationDTO {
  taskId: string;
  seekerId: string;
}

export interface CreateAssignmentEntityData {
  taskId: string;
  applicationId: string;
  seekerId: string;
  agreedAmount: number;
  dueDate: Date;
}

export interface CreateSubmissionEntityData extends CreateSubmissionDTO {
  assignmentId: string;
  revisionNumber: number;
}

export interface IMarketplaceRepository {
  // Categories
  listCategories(): Promise<TaskCategoryDTO[]>;
  findCategoryByIdOrSlug(idOrSlug: string): Promise<TaskCategoryDTO | null>;

  // Tasks
  createTask(data: CreateTaskEntityData): Promise<TaskDTO>;
  findTaskById(id: string): Promise<TaskDTO | null>;
  findTaskBySlug(slug: string): Promise<TaskDTO | null>;
  updateTask(id: string, data: UpdateTaskEntityData): Promise<TaskDTO>;
  listTasks(filters: TaskQueryFilters): Promise<PaginatedResult<TaskDTO>>;
  findTasksByProvider(providerId: string): Promise<TaskDTO[]>;
  updateTaskStatus(id: string, status: TaskStatus): Promise<TaskDTO>;

  // Applications
  createApplication(data: CreateApplicationEntityData): Promise<ApplicationDTO>;
  findApplicationById(id: string): Promise<ApplicationDTO | null>;
  findApplicationByTaskAndSeeker(taskId: string, seekerId: string): Promise<ApplicationDTO | null>;
  findApplicationsByTask(taskId: string): Promise<ApplicationDTO[]>;
  findApplicationsBySeeker(seekerId: string): Promise<ApplicationDTO[]>;
  updateApplicationStatus(id: string, status: ApplicationStatus): Promise<ApplicationDTO>;

  // Assignments & Atomic Application Acceptance
  acceptApplicationAndAssign(
    applicationId: string,
    taskId: string,
    seekerId: string,
    agreedAmount: number,
    dueDate: Date,
  ): Promise<TaskAssignmentDTO>;
  findAssignmentById(id: string): Promise<TaskAssignmentDTO | null>;
  findAssignmentByTaskId(taskId: string): Promise<TaskAssignmentDTO | null>;
  findAssignmentsBySeeker(seekerId: string): Promise<TaskAssignmentDTO[]>;
  updateAssignmentStatus(
    id: string,
    status: AssignmentStatus,
    completedAt?: Date,
  ): Promise<TaskAssignmentDTO>;

  // Submissions & Atomic Review Workflows
  submitWork(
    assignmentId: string,
    taskId: string,
    data: CreateSubmissionEntityData,
  ): Promise<WorkSubmissionDTO>;
  findSubmissionById(id: string): Promise<WorkSubmissionDTO | null>;
  findSubmissionsByAssignment(assignmentId: string): Promise<WorkSubmissionDTO[]>;
  reviewSubmission(
    submissionId: string,
    assignmentId: string,
    taskId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }>;

  // Testing / Cache helpers
  clearMemory?(): void;
}
