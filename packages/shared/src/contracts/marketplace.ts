import { TaskStatus, TaskType } from '../enums/tasks';
import { ApplicationStatus, AssignmentStatus } from '../enums/applications';
import { SubmissionStatus } from '../enums/submissions';

export interface TaskCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  iconName?: string | null;
  isActive: boolean;
}

export interface TaskUserSummaryDTO {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  universityName?: string | null;
  isStudentVerified: boolean;
  rating?: number;
}

export interface TaskDTO {
  id: string;
  providerId: string;
  provider?: TaskUserSummaryDTO;
  categoryId: string;
  category?: TaskCategoryDTO;
  title: string;
  slug: string;
  description: string;
  deliverablesDescription?: string | null;
  budget: number;
  taskType: TaskType;
  location?: string | null;
  deadline: string;
  status: TaskStatus;
  maxRevisions: number;
  maxApplicants: number;
  isFeatured: boolean;
  skills: string[];
  applicantCount: number;
  assignment?: TaskAssignmentDTO | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDTO {
  title: string;
  categoryId: string;
  description: string;
  deliverablesDescription?: string;
  budget: number;
  taskType: TaskType;
  location?: string;
  deadline: string;
  skills?: string[];
  maxRevisions?: number;
  maxApplicants?: number;
  status?: TaskStatus; // Can be DRAFT or OPEN
}

export interface UpdateTaskDTO {
  title?: string;
  categoryId?: string;
  description?: string;
  deliverablesDescription?: string;
  budget?: number;
  taskType?: TaskType;
  location?: string;
  deadline?: string;
  skills?: string[];
  maxRevisions?: number;
  maxApplicants?: number;
  status?: TaskStatus;
}

export interface TaskQueryFilters {
  search?: string;
  categoryId?: string;
  categorySlug?: string;
  taskType?: TaskType | 'ALL';
  status?: TaskStatus;
  minBudget?: number;
  maxBudget?: number;
  providerId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'deadline' | 'budget' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface ApplicationDTO {
  id: string;
  taskId: string;
  task?: TaskDTO;
  seekerId: string;
  seeker?: TaskUserSummaryDTO & { skills?: string[] };
  coverNote?: string | null;
  proposedRate?: number | null;
  estimatedDays?: number | null;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateApplicationDTO {
  coverNote?: string;
  proposedRate?: number;
  estimatedDays?: number;
  skills?: string[];
}

export interface TaskAssignmentDTO {
  id: string;
  taskId: string;
  task?: TaskDTO;
  applicationId: string;
  seekerId: string;
  seeker?: TaskUserSummaryDTO;
  agreedAmount: number;
  assignedAt: string;
  dueDate: string;
  completedAt?: string | null;
  status: AssignmentStatus;
  submissions?: WorkSubmissionDTO[];
}

export interface SubmissionAttachmentDTO {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

export interface WorkSubmissionDTO {
  id: string;
  assignmentId: string;
  revisionNumber: number;
  submissionNotes: string;
  externalLinks?: string[] | null;
  attachments?: SubmissionAttachmentDTO[];
  status: SubmissionStatus;
  feedbackNotes?: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
}

export interface CreateSubmissionDTO {
  submissionNotes: string;
  externalLinks?: string[];
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileSizeBytes: number;
    mimeType: string;
  }>;
}

export interface ReviewSubmissionDTO {
  action: 'APPROVE' | 'REQUEST_REVISION';
  feedbackNotes?: string;
}
