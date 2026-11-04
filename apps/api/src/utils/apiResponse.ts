import { Response } from 'express';
import { ApiResponse, ApiMeta, ApiErrorDetail, PaginatedResult } from '@campusconnect/shared';

export function sendSuccess<T>(
  res: Response,
  data: T,
  messageOrStatus?: string | number,
  statusCode: number = 200,
  meta?: ApiMeta,
): Response {
  let message = 'Request completed successfully';
  let status = statusCode;
  const customMeta = meta;

  if (typeof messageOrStatus === 'number') {
    status = messageOrStatus;
  } else if (typeof messageOrStatus === 'string') {
    message = messageOrStatus;
  }

  const requestId = (res.getHeader('x-request-id') as string) || customMeta?.requestId;
  const mergedMeta: ApiMeta | undefined =
    requestId || customMeta
      ? {
          ...(requestId ? { requestId } : {}),
          timestamp: new Date().toISOString(),
          ...customMeta,
        }
      : undefined;

  const payload: ApiResponse<T> = {
    success: true,
    message,
    data,
    error: null,
    ...(mergedMeta ? { meta: mergedMeta } : {}),
  };

  return res.status(status).json(payload);
}

export function sendCreated<T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully',
  meta?: ApiMeta,
): Response {
  return sendSuccess(res, data, message, 201, meta);
}

export function sendPaginated<T>(
  res: Response,
  paginatedData: PaginatedResult<T>,
  message: string = 'Records retrieved successfully',
): Response {
  const { items, total, page, limit, totalPages, hasNextPage, hasPrevPage } = paginatedData;

  const paginationMeta: ApiMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPrevPage,
  };

  return sendSuccess(res, items, message, 200, paginationMeta);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: ApiErrorDetail[],
  meta?: ApiMeta,
): Response {
  const requestId = (res.getHeader('x-request-id') as string) || meta?.requestId;
  const mergedMeta: ApiMeta | undefined =
    requestId || meta
      ? {
          ...(requestId ? { requestId } : {}),
          timestamp: new Date().toISOString(),
          ...meta,
        }
      : undefined;

  const payload: ApiResponse<null> = {
    success: false,
    message,
    data: null,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
    ...(mergedMeta ? { meta: mergedMeta } : {}),
  };

  return res.status(statusCode).json(payload);
}
