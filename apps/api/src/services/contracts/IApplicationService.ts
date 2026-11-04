import { ApplicationStatus } from '@campusconnect/shared';

export interface ApplyForTaskInput {
  taskId: string;
  applicantId: string;
  coverNote?: string;
  proposedPriceCoins?: number;
}

export interface ApplicationDTO {
  id: string;
  taskId: string;
  applicantId: string;
  coverNote?: string;
  proposedPriceCoins?: number;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IApplicationService {
  applyForTask(input: ApplyForTaskInput): Promise<ApplicationDTO>;
  withdrawApplication(applicationId: string, applicantId: string): Promise<void>;
  shortlistApplication(applicationId: string, providerId: string): Promise<ApplicationDTO>;
  rejectApplication(
    applicationId: string,
    providerId: string,
    reason?: string,
  ): Promise<ApplicationDTO>;
  getApplicationsByTask(taskId: string, providerId: string): Promise<ApplicationDTO[]>;
  getApplicationsByApplicant(applicantId: string): Promise<ApplicationDTO[]>;
}
