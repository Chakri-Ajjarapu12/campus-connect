import { IHealthService } from '../contracts/IHealthService';
import { IHealthRepository } from '../../repositories/contracts/IHealthRepository';
import { PrismaHealthRepository } from '../../repositories/implementations/PrismaHealthRepository';
import { HealthCheckData, ReadinessCheckData } from '@campusconnect/shared';

const processStartTime = Date.now();

export class HealthService implements IHealthService {
  private readonly healthRepo: IHealthRepository;

  constructor(healthRepo: IHealthRepository = new PrismaHealthRepository()) {
    this.healthRepo = healthRepo;
  }

  async getHealth(): Promise<HealthCheckData> {
    const uptimeSeconds = Math.floor((Date.now() - processStartTime) / 1000);

    return {
      status: 'healthy',
      application: 'CampusConnect API',
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds,
    };
  }

  async getReadiness(): Promise<ReadinessCheckData> {
    const uptimeSeconds = Math.floor((Date.now() - processStartTime) / 1000);
    const dbStatus = await this.healthRepo.checkDatabaseConnection();

    const isReady = dbStatus.status === 'connected';

    return {
      status: isReady ? 'ready' : 'not_ready',
      application: 'CampusConnect API',
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds,
      dependencies: {
        database: dbStatus,
      },
    };
  }
}

export const defaultHealthService = new HealthService();
