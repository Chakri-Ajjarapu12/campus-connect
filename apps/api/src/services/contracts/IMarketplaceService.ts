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
} from '@campusconnect/shared';

export interface IMarketplaceService {
  // Categories
  listCategories(): Promise<TaskCategoryDTO[]>;

  // Tasks (Provider & Seeker)
  createTask(userId: string, data: CreateTaskDTO): Promise<TaskDTO>;
  getTaskDetails(taskId: string): Promise<TaskDTO>;
  updateTask(taskId: string, userId: string, data: UpdateTaskDTO): Promise<TaskDTO>;
  publishTask(taskId: string, userId: string): Promise<TaskDTO>;
  closeTask(taskId: string, userId: string): Promise<TaskDTO>;
  listMarketplaceTasks(filters: TaskQueryFilters): Promise<PaginatedResult<TaskDTO>>;
  getProviderTasks(providerId: string): Promise<TaskDTO[]>;

  // Applications (Seeker apply, Provider review)
  applyForTask(
    taskId: string,
    seekerId: string,
    data: CreateApplicationDTO,
  ): Promise<ApplicationDTO>;
  getTaskApplicants(taskId: string, providerId: string): Promise<ApplicationDTO[]>;
  getMyApplications(seekerId: string): Promise<ApplicationDTO[]>;
  getApplicationDetails(applicationId: string, userId: string): Promise<ApplicationDTO>;
  acceptApplication(applicationId: string, providerId: string): Promise<TaskAssignmentDTO>;
  rejectApplication(applicationId: string, providerId: string): Promise<ApplicationDTO>;

  // Assignments & Deliverables
  getMyAssignments(seekerId: string): Promise<TaskAssignmentDTO[]>;
  getAssignmentDetails(assignmentId: string, userId: string): Promise<TaskAssignmentDTO>;
  submitWork(
    assignmentId: string,
    seekerId: string,
    data: CreateSubmissionDTO,
  ): Promise<WorkSubmissionDTO>;
  reviewSubmission(
    submissionId: string,
    providerId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }>;
}
