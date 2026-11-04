import { IBaseRepository } from './IBaseRepository';

export interface AssignmentEntity {
  id: string;
  taskId: string;
  workerId: string;
  agreedPriceCoins: number;
  status: string;
  assignedAt: Date;
  completedAt?: Date;
}

export interface IAssignmentRepository extends IBaseRepository<AssignmentEntity> {
  findByTaskId(taskId: string): Promise<AssignmentEntity | null>;
  findByWorkerId(workerId: string): Promise<AssignmentEntity[]>;
  updateStatus(id: string, status: string): Promise<AssignmentEntity>;
}
