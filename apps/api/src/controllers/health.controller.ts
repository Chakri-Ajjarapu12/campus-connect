import { Request, Response } from 'express';
import { IHealthService } from '../services/contracts/IHealthService';
import { defaultHealthService } from '../services/implementations/HealthService';
import { sendSuccess } from '../utils/apiResponse';

export class HealthController {
  private readonly healthService: IHealthService;

  constructor(healthService: IHealthService = defaultHealthService) {
    this.healthService = healthService;
  }

  getHealth = async (_req: Request, res: Response): Promise<void> => {
    const healthData = await this.healthService.getHealth();
    sendSuccess(res, healthData, 'CampusConnect API is healthy', 200);
  };

  getReadiness = async (req: Request, res: Response): Promise<void> => {
    const readinessData = await this.healthService.getReadiness();

    if (readinessData.status === 'ready') {
      sendSuccess(res, readinessData, 'All system dependencies operational', 200);
    } else {
      const requestId = req.id || (res.getHeader('x-request-id') as string);
      res.status(503).json({
        success: false,
        message: 'System dependency check failed',
        data: readinessData,
        error: {
          code: 'DEPENDENCY_UNAVAILABLE',
          message: 'One or more required system dependencies are not ready',
        },
        meta: {
          requestId,
          timestamp: new Date().toISOString(),
        },
      });
    }
  };
}

export const defaultHealthController = new HealthController();
