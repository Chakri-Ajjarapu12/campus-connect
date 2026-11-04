import { IBaseRepository } from './IBaseRepository';
import { TaskStatus, PaginationParams, PaginatedResult } from '@campusconnect/shared';

export interface TaskEntity {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  category: string;
  status: TaskStatus;
  budgetCoins: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskFilterCriteria {
  status?: TaskStatus;
  category?: string;
  campusId?: string;
  creatorId?: string;
  search?: string;
}

export interface ITaskRepository extends IBaseRepository<TaskEntity> {
  findManyByCriteria(
    criteria: TaskFilterCriteria,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<TaskEntity>>;
  updateStatus(id: string, status: TaskStatus): Promise<TaskEntity>;
  countByStatus(status: TaskStatus): Promise<number>;
}
