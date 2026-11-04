export interface AssignWorkerInput {
  taskId: string;
  workerId: string;
  providerId: string;
  agreedPriceCoins: number;
}

export interface AssignmentDTO {
  id: string;
  taskId: string;
  workerId: string;
  agreedPriceCoins: number;
  status: 'ACTIVE' | 'SUBMITTED' | 'COMPLETED' | 'CANCELLED';
  assignedAt: Date;
  completedAt?: Date;
}

export interface IAssignmentService {
  assignWorker(input: AssignWorkerInput): Promise<AssignmentDTO>;
  getAssignmentById(assignmentId: string): Promise<AssignmentDTO>;
  getAssignmentByTaskId(taskId: string): Promise<AssignmentDTO>;
  getAssignmentsForWorker(workerId: string): Promise<AssignmentDTO[]>;
}
