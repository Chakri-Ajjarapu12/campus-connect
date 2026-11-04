import { IAuthRepository } from './contracts/IAuthRepository';
import { PrismaAuthRepository } from './implementations/PrismaAuthRepository';
import { InMemoryAuthRepository } from './implementations/InMemoryAuthRepository';
import { logger } from '../utils/logger';

export * from './contracts';
export * from './implementations/PrismaHealthRepository';
export * from './implementations/PrismaAuthRepository';
export * from './implementations/InMemoryAuthRepository';

export const defaultInMemoryAuthRepository = new InMemoryAuthRepository();
export const defaultPrismaAuthRepository = new PrismaAuthRepository();

/**
 * Resolves the authentication repository based on explicit environment configuration.
 * - In production: strictly returns PrismaAuthRepository (fails safely if PostgreSQL is unavailable).
 * - In test environment (NODE_ENV=test) or explicit development toggle (ALLOW_IN_MEMORY_AUTH=true):
 *   returns InMemoryAuthRepository.
 */
export function resolveAuthRepository(): IAuthRepository & { clearMemory?: () => void } {
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';
  const allowInMemory = process.env.ALLOW_IN_MEMORY_AUTH === 'true';

  if (isProduction) {
    return defaultPrismaAuthRepository;
  }

  if (isTest || allowInMemory) {
    if (allowInMemory && !isTest) {
      logger.warn(
        '[AUTH_SECURITY] Explicit in-memory authentication enabled via ALLOW_IN_MEMORY_AUTH=true. Never use in production.',
      );
    }
    return defaultInMemoryAuthRepository;
  }

  return defaultPrismaAuthRepository;
}

export const defaultAuthRepository = resolveAuthRepository();
