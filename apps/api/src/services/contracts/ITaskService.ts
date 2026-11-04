import { TaskStatus, PaginationParams, PaginatedResult } from '@campusconnect/shared';

export interface CreateTaskInput {
  creatorId: string;
  title: string;
  description: string;
  category: string;
  budgetCoins: number;
  deadline?: Date;
  campusId?: string;
  locationType?: 'REMOTE' | 'ON_CAMPUS';
  requiredSkills?: string[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  category?: string;
  budgetCoins?: number;
  deadline?: Date;
  locationType?: 'REMOTE' | 'ON_CAMPUS';
  requiredSkills?: string[];
}

export interface TaskDTO {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  category: string;
  status: TaskStatus;
  budgetCoins: number;
  deadline?: Date;
  campusId?: string;
  locationType: string;
  applicantCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskSearchFilters {
  status?: TaskStatus;
  category?: string;
  campusId?: string;
  creatorId?: string;
  minBudget?: number;
  maxBudget?: number;
  search?: string;
}

export interface ITaskService {
  createTask(input: CreateTaskInput): Promise<TaskDTO>;
  getTaskById(taskId: string): Promise<TaskDTO>;
  updateTask(taskId: string, userId: string, input: UpdateTaskInput): Promise<TaskDTO>;
  publishTask(taskId: string, userId: string): Promise<TaskDTO>;
  cancelTask(taskId: string, userId: string, reason?: string): Promise<TaskDTO>;
  listTasks(
    filters: TaskSearchFilters,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<TaskDTO>>;
}
