import { Response } from 'express';
import { ApiResponse, ApiMeta, ApiErrorDetail } from '@campusconnect/shared';

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode: number = 200,
  meta?: ApiMeta,
): Response {
  const payload: ApiResponse<T> = {
    success: true,
    data,
    error: null,
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
}

export function sendCreated<T>(res: Response, data: T, meta?: ApiMeta): Response {
  return sendSuccess(res, data, 201, meta);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: ApiErrorDetail[],
): Response {
  const payload: ApiResponse<null> = {
    success: false,
    data: null,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
  };
  return res.status(statusCode).json(payload);
}
