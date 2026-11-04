import { SubmissionStatus } from '@campusconnect/shared';

export interface SubmitWorkInput {
  assignmentId: string;
  workerId: string;
  workerNotes?: string;
  evidenceUrls: string[];
}

export interface ReviewSubmissionInput {
  submissionId: string;
  providerId: string;
  action: 'APPROVE' | 'REQUEST_REVISION';
  feedback?: string;
}

export interface SubmissionDTO {
  id: string;
  assignmentId: string;
  workerNotes?: string;
  evidenceUrls: string[];
  status: SubmissionStatus;
  feedback?: string;
  submittedAt: Date;
  reviewedAt?: Date;
}

export interface ISubmissionService {
  submitWork(input: SubmitWorkInput): Promise<SubmissionDTO>;
  reviewSubmission(input: ReviewSubmissionInput): Promise<SubmissionDTO>;
  getSubmissionsByAssignment(assignmentId: string): Promise<SubmissionDTO[]>;
}
