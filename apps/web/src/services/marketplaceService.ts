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
  TaskStatus,
  ApiResponse,
} from '@campusconnect/shared';
import { requestApi } from './api';

export class MarketplaceService {
  // Categories
  async getCategories(): Promise<TaskCategoryDTO[]> {
    try {
      const res = await requestApi<TaskCategoryDTO[]>('/tasks/categories');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  }

  // Tasks
  async listTasks(filters: TaskQueryFilters = {}): Promise<ApiResponse<TaskDTO[]>> {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.categorySlug) params.set('categorySlug', filters.categorySlug);
    if (filters.taskType && filters.taskType !== 'ALL') params.set('taskType', filters.taskType);
    if (filters.status) params.set('status', filters.status);
    if (filters.minBudget !== undefined) params.set('minBudget', String(filters.minBudget));
    if (filters.maxBudget !== undefined) params.set('maxBudget', String(filters.maxBudget));
    if (filters.page !== undefined) params.set('page', String(filters.page));
    if (filters.limit !== undefined) params.set('limit', String(filters.limit));
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.sortOrder) params.set('sortOrder', filters.sortOrder);

    const queryString = params.toString();
    const endpoint = `/tasks${queryString ? `?${queryString}` : ''}`;
    const res = await requestApi<TaskDTO[]>(endpoint);
    return {
      ...res,
      data: Array.isArray(res.data) ? res.data : [],
    };
  }

  async getTaskById(id: string): Promise<TaskDTO> {
    const res = await requestApi<TaskDTO>(`/tasks/${id}`);
    if (!res.data) throw new Error('Task not found');
    return res.data;
  }

  async createTask(data: CreateTaskDTO): Promise<TaskDTO> {
    const res = await requestApi<TaskDTO>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error('Failed to create task');
    return res.data;
  }

  async updateTask(id: string, data: UpdateTaskDTO): Promise<TaskDTO> {
    const res = await requestApi<TaskDTO>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error('Failed to update task');
    return res.data;
  }

  async publishTask(id: string): Promise<TaskDTO> {
    const res = await requestApi<TaskDTO>(`/tasks/${id}/publish`, {
      method: 'POST',
    });
    if (!res.data) throw new Error('Failed to publish task');
    return res.data;
  }

  async closeTask(id: string): Promise<TaskDTO> {
    const res = await requestApi<TaskDTO>(`/tasks/${id}/close`, {
      method: 'POST',
    });
    if (!res.data) throw new Error('Failed to close task');
    return res.data;
  }

  async getMyPostedTasks(): Promise<TaskDTO[]> {
    try {
      const res = await requestApi<TaskDTO[]>('/tasks/provider/my-tasks');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  }

  // Applications
  async applyForTask(taskId: string, data: CreateApplicationDTO): Promise<ApplicationDTO> {
    const res = await requestApi<ApplicationDTO>(`/tasks/${taskId}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error('Failed to submit application');
    return res.data;
  }

  async getTaskApplicants(taskId: string): Promise<ApplicationDTO[]> {
    try {
      const res = await requestApi<ApplicationDTO[]>(`/tasks/${taskId}/applicants`);
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  }

  async getMyApplications(): Promise<ApplicationDTO[]> {
    try {
      const res = await requestApi<ApplicationDTO[]>('/applications/my-applications');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  }

  async getApplicationDetails(id: string): Promise<ApplicationDTO> {
    const res = await requestApi<ApplicationDTO>(`/applications/${id}`);
    if (!res.data) throw new Error('Application not found');
    return res.data;
  }

  async acceptApplication(id: string): Promise<TaskAssignmentDTO> {
    const res = await requestApi<TaskAssignmentDTO>(`/applications/${id}/accept`, {
      method: 'POST',
    });
    if (!res.data) throw new Error('Failed to accept application');
    return res.data;
  }

  async rejectApplication(id: string): Promise<ApplicationDTO> {
    const res = await requestApi<ApplicationDTO>(`/applications/${id}/reject`, {
      method: 'POST',
    });
    if (!res.data) throw new Error('Failed to reject application');
    return res.data;
  }

  // Assignments & Deliverables
  async getMyAssignments(): Promise<TaskAssignmentDTO[]> {
    try {
      const res = await requestApi<TaskAssignmentDTO[]>('/assignments/my-assignments');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  }

  async getAssignmentDetails(id: string): Promise<TaskAssignmentDTO> {
    const res = await requestApi<TaskAssignmentDTO>(`/assignments/${id}`);
    if (!res.data) throw new Error('Assignment not found');
    return res.data;
  }

  async submitWork(assignmentId: string, data: CreateSubmissionDTO): Promise<WorkSubmissionDTO> {
    const res = await requestApi<WorkSubmissionDTO>(`/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error('Failed to submit work');
    return res.data;
  }

  async reviewSubmission(
    submissionId: string,
    data: ReviewSubmissionDTO,
  ): Promise<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }> {
    const res = await requestApi<{ submission: WorkSubmissionDTO; taskStatus: TaskStatus }>(
      `/submissions/${submissionId}/review`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
    if (!res.data) throw new Error('Failed to review submission');
    return res.data;
  }
}

export const marketplaceService = new MarketplaceService();
