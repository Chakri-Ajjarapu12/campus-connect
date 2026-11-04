import { ApiErrorDetail } from '@campusconnect/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: ApiErrorDetail[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    code: string = 'INTERNAL_ERROR',
    details?: ApiErrorDetail[],
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', code: string = 'NOT_FOUND') {
    super(404, message, code);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request', code: string = 'BAD_REQUEST') {
    super(400, message, code);
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string = 'Validation failed',
    details?: ApiErrorDetail[],
    code: string = 'VALIDATION_ERROR',
  ) {
    super(400, message, code, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required', code: string = 'UNAUTHORIZED') {
    super(401, message, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Access denied', code: string = 'FORBIDDEN') {
    super(403, message, code);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict with current state', code: string = 'CONFLICT') {
    super(409, message, code);
  }
}

export class RateLimitError extends AppError {
  constructor(
    message: string = 'Too many requests, please try again later',
    code: string = 'TOO_MANY_REQUESTS',
  ) {
    super(429, message, code);
  }
}

export class InternalServerError extends AppError {
  constructor(
    message: string = 'An unexpected internal server error occurred',
    code: string = 'INTERNAL_SERVER_ERROR',
  ) {
    super(500, message, code);
  }
}

export class BadGatewayError extends AppError {
  constructor(
    message: string = 'Upstream dependency failed or unavailable',
    code: string = 'BAD_GATEWAY',
  ) {
    super(502, message, code);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(
    message: string = 'Service temporarily unavailable',
    code: string = 'SERVICE_UNAVAILABLE',
  ) {
    super(503, message, code);
  }
}
