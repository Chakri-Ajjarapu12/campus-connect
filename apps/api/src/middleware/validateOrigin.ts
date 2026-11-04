import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors/AppError';

/**
 * Validates the Origin and Referer headers against allowed frontend origins.
 * Provides strict CSRF protection for cookie-authenticated endpoints (e.g., refresh token, logout).
 */
export function validateOrigin(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  // Requests without origin/referer (e.g., direct programmatic API calls, curl, or standard test runs without origin)
  // are allowed unless an explicit foreign origin/referer was specified.
  if (!origin && !referer) {
    return next();
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const defaultOrigins = isProduction
    ? ['https://campusconnect.edu']
    : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

  const configuredOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const allowedOrigins = configuredOrigins.length > 0 ? configuredOrigins : defaultOrigins;

  let requestOrigin: string | undefined = origin;
  if (!requestOrigin && referer) {
    try {
      requestOrigin = new URL(referer).origin;
    } catch {
      requestOrigin = undefined;
    }
  }

  if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
    return next(
      new ForbiddenError(
        `Cross-Site Request Forgery (CSRF) blocked: untrusted origin '${requestOrigin}'`,
        'CSRF_ORIGIN_DENIED',
      ),
    );
  }

  next();
}
