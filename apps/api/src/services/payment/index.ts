import { IPaymentProvider, IPayoutProvider } from './IPaymentProvider';
import { defaultMockPaymentProvider } from './MockPaymentProvider';
import { defaultDisabledPaymentProvider } from './DisabledPaymentProvider';
import { logger } from '../../utils/logger';

export * from './IPaymentProvider';
export * from './IPayoutProvider';
export * from './MockPaymentProvider';
export * from './DisabledPaymentProvider';

/**
 * Resolves the payment gateway provider.
 * - In production: Mock payment provider is strictly disallowed. Defaults to DisabledPaymentProvider.
 * - In test environment (NODE_ENV=test) or explicit local toggle (ALLOW_MOCK_PAYMENTS=true): allows MockPaymentProvider.
 * - In standard development: DisabledPaymentProvider prevents accidental simulation.
 */
export function resolvePaymentProvider(): IPaymentProvider & IPayoutProvider {
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';
  const allowMock = process.env.ALLOW_MOCK_PAYMENTS === 'true';

  if (isProduction) {
    if (allowMock) {
      logger.error(
        '[PAYMENT_SECURITY] Critical: ALLOW_MOCK_PAYMENTS=true is strictly ignored in production. MockPaymentProvider is completely disabled.',
      );
    }
    logger.info(
      '[PAYMENT_SECURITY] Production environment detected: MockPaymentProvider is disabled.',
    );
    return defaultDisabledPaymentProvider;
  }

  if (isTest || allowMock) {
    if (allowMock && !isTest) {
      logger.warn(
        '[PAYMENT_SECURITY] Mock payment operations explicitly enabled via ALLOW_MOCK_PAYMENTS=true.',
      );
    }
    return defaultMockPaymentProvider;
  }

  return defaultDisabledPaymentProvider;
}

export const defaultPaymentProvider = resolvePaymentProvider();
