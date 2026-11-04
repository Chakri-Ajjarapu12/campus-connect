import { Request, Response, NextFunction } from 'express';
import { redactSensitiveData } from '../utils/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const correlationId = req.id || (req.headers['x-request-id'] as string) || 'unknown';
  const startMs = Date.now();
  req.startTime = startMs;

  res.on('finish', () => {
    const durationMs = Date.now() - startMs;
    const logData = {
      timestamp: new Date().toISOString(),
      requestId: correlationId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: `${durationMs}ms`,
      ip: req.ip || req.socket.remoteAddress || 'unknown',
      userAgent: req.get('user-agent') || 'unknown',
    };

    if (process.env.NODE_ENV !== 'test') {
      console.log(JSON.stringify(redactSensitiveData(logData)));
    }
  });

  next();
}
