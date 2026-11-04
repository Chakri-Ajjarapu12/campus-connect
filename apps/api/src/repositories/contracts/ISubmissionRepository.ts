import { IBaseRepository } from './IBaseRepository';
import { SubmissionStatus } from '@campusconnect/shared';

export interface SubmissionEntity {
  id: string;
  assignmentId: string;
  workerNotes?: string;
  evidenceUrls: string[];
  status: SubmissionStatus;
  submittedAt: Date;
  reviewedAt?: Date;
}

export interface ISubmissionRepository extends IBaseRepository<SubmissionEntity> {
  findByAssignmentId(assignmentId: string): Promise<SubmissionEntity[]>;
  updateStatus(id: string, status: SubmissionStatus): Promise<SubmissionEntity>;
}
