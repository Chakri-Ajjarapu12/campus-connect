import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { sendError } from '../utils/apiResponse';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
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

  // Unhandled internal server error
  const isDev = process.env.NODE_ENV === 'development';
  if (process.env.NODE_ENV !== 'test') {
    console.error('[UNHANDLED_ERROR]', err);
  }

  sendError(
    res,
    500,
    'INTERNAL_SERVER_ERROR',
    isDev ? err.message : 'An unexpected internal server error occurred',
  );
}
