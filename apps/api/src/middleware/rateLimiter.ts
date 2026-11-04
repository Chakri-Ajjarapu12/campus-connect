import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { sendError } from '../utils/apiResponse';

export interface RateLimiterOptions {
  windowMs?: number;
  max?: number;
  message?: string;
  skipInTest?: boolean;
}

export function createRateLimiter(customOptions?: RateLimiterOptions) {
  const windowMs = customOptions?.windowMs ?? 15 * 60 * 1000; // 15 minutes default
  const max = customOptions?.max ?? 100; // 100 requests per windowMs
  const message = customOptions?.message ?? 'Too many requests, please try again later.';
  const skipInTest = customOptions?.skipInTest ?? true;

  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-6', // Sets RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
    legacyHeaders: true, // Sets X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
    skip: () => skipInTest && process.env.NODE_ENV === 'test',
    handler: (_req: Request, res: Response) => {
      sendError(res, 429, 'TOO_MANY_REQUESTS', message);
    },
  });
}

/**
 * Global rate limiter for public API endpoints.
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  skipInTest: true,
});

/**
 * Stricter rate limiter for authentication endpoints (login, register, password reset)
 * to defend against credential stuffing and brute-force attacks.
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
  skipInTest: true,
});
