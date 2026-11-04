import { IBaseRepository } from './IBaseRepository';
import { ApplicationStatus } from '@campusconnect/shared';

export interface ApplicationEntity {
  id: string;
  taskId: string;
  applicantId: string;
  coverNote?: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IApplicationRepository extends IBaseRepository<ApplicationEntity> {
  findByTaskId(taskId: string): Promise<ApplicationEntity[]>;
  findByApplicantId(applicantId: string): Promise<ApplicationEntity[]>;
  findByTaskAndApplicant(taskId: string, applicantId: string): Promise<ApplicationEntity | null>;
  updateStatus(id: string, status: ApplicationStatus): Promise<ApplicationEntity>;
}
