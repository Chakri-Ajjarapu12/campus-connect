import crypto from 'crypto';
import {
  PaymentIntentDTO,
  RefundDTO,
  PayoutDTO,
  PaymentWebhookEventDTO,
  PayoutStatus,
  WebhookProcessingStatus,
} from '@campusconnect/shared';
import {
  IPaymentProvider,
  IPayoutProvider,
  CreatePaymentIntentParams,
  RefundPaymentParams,
  CreatePayoutParams,
} from './IPaymentProvider';
import { logger } from '../../utils/logger';

export class MockPaymentProvider implements IPaymentProvider, IPayoutProvider {
  private readonly defaultSecret: string | undefined;

  constructor(defaultSecret?: string) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
      );
    }
    this.defaultSecret = defaultSecret || process.env.PAYMENT_WEBHOOK_SECRET;
    logger.info(
      '[PAYMENT_PROVIDER] MockPaymentProvider initialized in PREPARATION MODE. No real transactions will occur.',
    );
  }

  async createPaymentIntent(params: CreatePaymentIntentParams): Promise<PaymentIntentDTO> {
    const id = `pi_mock_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const clientSecret = `${id}_secret_${crypto.randomBytes(8).toString('hex')}`;

    logger.info(
      `[PAYMENT_PROVIDER] Created mock PaymentIntent ${id} for task ${params.taskId} ($${params.amount} ${params.currency})`,
    );

    return {
      id,
      amount: params.amount,
      currency: params.currency,
      status: 'REQUIRES_PAYMENT_METHOD',
      clientSecret,
      metadata: params.metadata,
    };
  }

  async confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntentDTO> {
    logger.info(
      `[PAYMENT_PROVIDER] Simulating confirmation of mock PaymentIntent ${paymentIntentId}`,
    );

    return {
      id: paymentIntentId,
      amount: 0,
      currency: 'USD',
      status: 'SUCCEEDED',
    };
  }

  async refundPayment(params: RefundPaymentParams): Promise<RefundDTO> {
    const refundId = `re_mock_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    logger.info(
      `[PAYMENT_PROVIDER] Simulating refund ${refundId} for PaymentIntent ${params.paymentIntentId}`,
    );

    return {
      id: refundId,
      paymentIntentId: params.paymentIntentId,
      amount: params.amount || 0,
      currency: 'USD',
      status: 'SUCCEEDED',
      reason: params.reason || 'requested_by_customer',
    };
  }

  verifyWebhookSignature(payload: string | Buffer, signature: string, secret?: string): boolean {
    if (!signature) {
      return false;
    }

    const isTest = process.env.NODE_ENV === 'test';

    // Strictly restrict test signatures to automated test environments
    if (signature === 'valid-mock-signature' || signature.startsWith('mock_sig_')) {
      if (isTest) {
        return true;
      }
      logger.warn('[PAYMENT_WEBHOOK] Rejected test signature header in non-test environment');
      return false;
    }

    const webhookSecret = secret || this.defaultSecret;
    if (!webhookSecret) {
      logger.warn(
        '[PAYMENT_WEBHOOK] No webhook secret configured. Rejecting webhook signature verification.',
      );
      return false;
    }

    try {
      const payloadString = typeof payload === 'string' ? payload : payload.toString('utf-8');
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(payloadString)
        .digest('hex');

      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
    } catch {
      return false;
    }
  }

  parseWebhookEvent(payload: string | Buffer): PaymentWebhookEventDTO {
    const payloadString = typeof payload === 'string' ? payload : payload.toString('utf-8');
    const parsed = JSON.parse(payloadString) as Record<string, unknown>;

    const eventId =
      (parsed.id as string) ||
      (parsed.eventId as string) ||
      `evt_mock_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const eventType =
      (parsed.type as string) || (parsed.eventType as string) || 'payment_intent.succeeded';

    return {
      id: crypto.randomUUID(),
      provider: 'mock',
      eventId,
      eventType,
      isSignatureVerified: true,
      processedStatus: WebhookProcessingStatus.PENDING,
      errorMessage: null,
      createdAt: new Date().toISOString(),
    };
  }

  async createPayout(params: CreatePayoutParams): Promise<PayoutDTO> {
    const externalPayoutId = `po_mock_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    logger.info(
      `[PAYOUT_PROVIDER] Simulating payout dispatch ${externalPayoutId} for user ${params.userId}`,
    );

    return {
      id: crypto.randomUUID(),
      userId: params.userId,
      amount: params.amount,
      currency: params.currency,
      payoutMethod: params.payoutMethod,
      destinationDetails: params.destinationDetails,
      status: PayoutStatus.PROCESSING,
      transactionReference: externalPayoutId,
      idempotencyKey: params.idempotencyKey,
      requestedAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };
  }

  async getPayoutStatus(externalPayoutId: string): Promise<PayoutDTO> {
    return {
      id: crypto.randomUUID(),
      userId: 'unknown',
      amount: 0,
      currency: 'USD',
      payoutMethod: 'DIRECT_DEPOSIT',
      destinationDetails: { method: 'DIRECT_DEPOSIT' },
      status: PayoutStatus.COMPLETED,
      transactionReference: externalPayoutId,
      idempotencyKey: crypto.randomUUID(),
      requestedAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };
  }
}

let _defaultMockInstance: MockPaymentProvider | null = null;

export function getMockPaymentProvider(): MockPaymentProvider {
  if (process.env.NODE_ENV === 'production') {
    _defaultMockInstance = null;
    throw new Error(
      '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
    );
  }
  if (!_defaultMockInstance) {
    _defaultMockInstance = new MockPaymentProvider();
  }
  return _defaultMockInstance;
}

export const defaultMockPaymentProvider: MockPaymentProvider = new Proxy(
  Object.create(MockPaymentProvider.prototype) as MockPaymentProvider,
  {
    get(_target, prop) {
      if (process.env.NODE_ENV === 'production') {
        _defaultMockInstance = null;
        throw new Error(
          '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
        );
      }
      const instance = getMockPaymentProvider();
      const val = (instance as unknown as Record<string | symbol, unknown>)[prop];
      return typeof val === 'function' ? val.bind(instance) : val;
    },
  },
);
