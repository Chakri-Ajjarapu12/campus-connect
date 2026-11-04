export interface ApiMeta {
  requestId?: string;
  timestamp?: string;
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T | null;
  error: ApiError | null;
  meta?: ApiMeta;
}

export interface HealthCheckData {
  status: 'healthy' | 'degraded' | 'unhealthy';
  application: string;
  environment: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
}

export interface DependencyStatus {
  status: 'connected' | 'disconnected' | 'error';
  responseTimeMs?: number;
  message?: string;
}

export interface ReadinessCheckData {
  status: 'ready' | 'not_ready';
  application: string;
  environment: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
  dependencies: {
    database: DependencyStatus;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type UUID = string;
