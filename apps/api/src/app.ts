import express, { Express } from 'express';
import cookieParser from 'cookie-parser';
import {
  requestId,
  requestLogger,
  errorHandler,
  apiRateLimiter,
  createSecurityHeaders,
  createCorsMiddleware,
} from './middleware';
import apiRoutes from './routes';
import healthRoutes from './routes/v1/health.routes';
import { NotFoundError } from './errors';

export function createApp(): Express {
  const app = express();

  // 1. Correlation ID tracking (must run first to stamp every request)
  app.use(requestId);

  // 2. Security HTTP headers
  app.use(createSecurityHeaders());

  // 3. Environment-aware CORS configuration
  app.use(createCorsMiddleware());

  // 4. Rate Limiting for public endpoints
  app.use(apiRateLimiter);

  // 5. Request structured logging and latency measurement
  app.use(requestLogger);

  // 6. Request body & cookie parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // 7. Root-level operational probes (for Kubernetes, ALB, container orchestrators)
  app.use('/', healthRoutes);

  // 8. Versioned API Routes (/api/v1)
  app.use('/api', apiRoutes);

  // 9. Catch-all 404 handler for undefined routes
  app.use((req, _res, next) => {
    next(new NotFoundError(`Endpoint ${req.method} ${req.originalUrl} does not exist`));
  });

  // 10. Centralized Error Handler (must be registered last)
  app.use(errorHandler);

  return app;
}

export const app = createApp();
