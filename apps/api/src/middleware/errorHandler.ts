import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';
import { sendError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const requestId = req.id || (res.getHeader('x-request-id') as string);

  // Operational AppError
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  // Zod Validation Error
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
      code: issue.code,
    }));
    sendError(res, 400, 'VALIDATION_ERROR', 'Input validation failed', details);
    return;
  }

  // SyntaxError from invalid JSON body
  if (err instanceof SyntaxError && 'status' in err && (err as { status: number }).status === 400) {
    sendError(res, 400, 'MALFORMED_JSON', 'Malformed JSON in request body');
    return;
  }

  // CORS Policy Rejection
  if (err.message && err.message.includes('CORS policy')) {
    sendError(res, 403, 'CORS_FORBIDDEN', err.message);
    return;
  }

  // Unhandled internal server error
  const isDev = process.env.NODE_ENV === 'development';
  logger.error(
    'Unhandled internal server error',
    { error: err.message, stack: err.stack },
    requestId,
  );

  sendError(
    res,
    500,
    'INTERNAL_SERVER_ERROR',
    isDev ? err.message : 'An unexpected internal server error occurred',
  );
}
