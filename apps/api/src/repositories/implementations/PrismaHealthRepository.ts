import { PrismaClient } from '@prisma/client';
import { IHealthRepository } from '../contracts/IHealthRepository';
import { DependencyStatus } from '@campusconnect/shared';
import prismaClient from '../../config/db';

export class PrismaHealthRepository implements IHealthRepository {
  private readonly db: PrismaClient;

  constructor(db: PrismaClient = prismaClient) {
    this.db = db;
  }

  async checkDatabaseConnection(timeoutMs = 3000): Promise<DependencyStatus> {
    const startTime = Date.now();

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Database query timed out')), timeoutMs);
      });

      // Simple, fast ping query
      const pingPromise = this.db.$queryRaw`SELECT 1`;

      await Promise.race([pingPromise, timeoutPromise]);
      const responseTimeMs = Date.now() - startTime;

      return {
        status: 'connected',
        responseTimeMs,
        message: 'Database connection operational',
      };
    } catch (error) {
      const responseTimeMs = Date.now() - startTime;
      const isTimeout = error instanceof Error && error.message.includes('timed out');

      return {
        status: 'disconnected',
        responseTimeMs,
        message: isTimeout ? 'Database ping timed out' : 'Database connection unavailable',
      };
    }
  }
}
