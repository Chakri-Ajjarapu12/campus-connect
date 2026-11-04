import { IAuthRepository } from './contracts/IAuthRepository';
import { PrismaAuthRepository } from './implementations/PrismaAuthRepository';
import { InMemoryAuthRepository } from './implementations/InMemoryAuthRepository';
import { IMarketplaceRepository } from './contracts/IMarketplaceRepository';
import { PrismaMarketplaceRepository } from './implementations/PrismaMarketplaceRepository';
import { InMemoryMarketplaceRepository } from './implementations/InMemoryMarketplaceRepository';
import { IFinancialRepository } from './contracts/IFinancialRepository';
import { PrismaFinancialRepository } from './implementations/PrismaFinancialRepository';
import { InMemoryFinancialRepository } from './implementations/InMemoryFinancialRepository';
import { logger } from '../utils/logger';

export * from './contracts';
export * from './contracts/IMarketplaceRepository';
export * from './contracts/IFinancialRepository';
export * from './implementations/PrismaHealthRepository';
export * from './implementations/PrismaAuthRepository';
export * from './implementations/InMemoryAuthRepository';
export * from './implementations/PrismaMarketplaceRepository';
export * from './implementations/InMemoryMarketplaceRepository';
export * from './implementations/PrismaFinancialRepository';
export * from './implementations/InMemoryFinancialRepository';

export const defaultInMemoryAuthRepository = new InMemoryAuthRepository();
export const defaultPrismaAuthRepository = new PrismaAuthRepository();

export const defaultInMemoryMarketplaceRepository = new InMemoryMarketplaceRepository();
export const defaultPrismaMarketplaceRepository = new PrismaMarketplaceRepository();

export const defaultInMemoryFinancialRepository = new InMemoryFinancialRepository();
export const defaultPrismaFinancialRepository = new PrismaFinancialRepository();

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

/**
 * Resolves the marketplace repository based on explicit environment configuration.
 * - In production: strictly returns PrismaMarketplaceRepository.
 * - In test environment (NODE_ENV=test) or explicit development toggle (ALLOW_IN_MEMORY_AUTH=true):
 *   returns InMemoryMarketplaceRepository.
 */
export function resolveMarketplaceRepository(): IMarketplaceRepository & {
  clearMemory?: () => void;
} {
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';
  const allowInMemory = process.env.ALLOW_IN_MEMORY_AUTH === 'true';

  if (isProduction) {
    return defaultPrismaMarketplaceRepository;
  }

  if (isTest || allowInMemory) {
    return defaultInMemoryMarketplaceRepository;
  }

  return defaultPrismaMarketplaceRepository;
}

export const defaultMarketplaceRepository = resolveMarketplaceRepository();

/**
 * Resolves the financial repository based on explicit environment configuration.
 * - In production: strictly returns PrismaFinancialRepository.
 * - In test environment (NODE_ENV=test) or explicit development toggle (ALLOW_IN_MEMORY_AUTH=true):
 *   returns InMemoryFinancialRepository.
 */
export function resolveFinancialRepository(): IFinancialRepository & {
  clearMemory?: () => void;
} {
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';
  const allowInMemory = process.env.ALLOW_IN_MEMORY_AUTH === 'true';

  if (isProduction) {
    return defaultPrismaFinancialRepository;
  }

  if (isTest || allowInMemory) {
    return defaultInMemoryFinancialRepository;
  }

  return defaultPrismaFinancialRepository;
}

export const defaultFinancialRepository = resolveFinancialRepository();
