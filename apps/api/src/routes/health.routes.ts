import { Router, Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse';
import { HealthCheckData } from '@campusconnect/shared';

const router = Router();
const startTime = Date.now();

router.get('/health', (_req: Request, res: Response) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  const healthData: HealthCheckData = {
    status: 'healthy',
    application: 'CampusConnect API',
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds,
  };

  sendSuccess(res, healthData);
});

export default router;
