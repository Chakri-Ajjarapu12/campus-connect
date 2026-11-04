import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

const REQUEST_ID_HEADER = 'x-request-id';
// Allowed: 1-64 alphanumeric characters, underscores, and hyphens.
const VALID_REQUEST_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function isValidRequestId(id: unknown): id is string {
  return typeof id === 'string' && VALID_REQUEST_ID_REGEX.test(id.trim());
}

export function requestId(req: Request, res: Response, next: NextFunction): void {
  const incomingId = req.headers[REQUEST_ID_HEADER];
  let correlationId: string;

  if (isValidRequestId(incomingId)) {
    correlationId = incomingId.trim();
  } else {
    correlationId = crypto.randomUUID();
  }

  req.id = correlationId;
  req.headers[REQUEST_ID_HEADER] = correlationId;
  res.setHeader(REQUEST_ID_HEADER, correlationId);

  next();
}
