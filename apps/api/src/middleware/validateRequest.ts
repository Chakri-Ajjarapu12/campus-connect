import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../errors/AppError';
import { ApiErrorDetail } from '@campusconnect/shared';

export interface RequestValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validateRequest(schemas: RequestValidationSchemas) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const errorDetails: ApiErrorDetail[] = [];

    if (schemas.body) {
      const result = await schemas.body.safeParseAsync(req.body);
      if (!result.success) {
        collectZodIssues('body', result.error, errorDetails);
      } else {
        req.body = result.data;
      }
    }

    if (schemas.query) {
      const result = await schemas.query.safeParseAsync(req.query);
      if (!result.success) {
        collectZodIssues('query', result.error, errorDetails);
      } else {
        req.query = result.data;
      }
    }

    if (schemas.params) {
      const result = await schemas.params.safeParseAsync(req.params);
      if (!result.success) {
        collectZodIssues('params', result.error, errorDetails);
      } else {
        req.params = result.data;
      }
    }

    if (errorDetails.length > 0) {
      next(new ValidationError('Input validation failed', errorDetails));
      return;
    }

    next();
  };
}

function collectZodIssues(
  source: 'body' | 'query' | 'params',
  error: ZodError,
  targetList: ApiErrorDetail[],
): void {
  for (const issue of error.issues) {
    const path = issue.path.length > 0 ? `${source}.${issue.path.join('.')}` : source;
    targetList.push({
      field: path,
      message: issue.message,
      code: issue.code,
    });
  }
}
