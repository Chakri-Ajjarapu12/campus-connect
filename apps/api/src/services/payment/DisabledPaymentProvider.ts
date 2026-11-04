import {
  PaymentIntentDTO,
  RefundDTO,
  PayoutDTO,
  PaymentWebhookEventDTO,
} from '@campusconnect/shared';
import {
  IPaymentProvider,
  IPayoutProvider,
  CreatePaymentIntentParams,
  RefundPaymentParams,
  CreatePayoutParams,
} from './IPaymentProvider';
import { ServiceUnavailableError } from '../../errors/AppError';

export class DisabledPaymentProvider implements IPaymentProvider, IPayoutProvider {
  async createPaymentIntent(_params: CreatePaymentIntentParams): Promise<PaymentIntentDTO> {
    throw new ServiceUnavailableError(
      'Payment provider is not configured. External payment operations are disabled.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }

  async confirmPaymentIntent(_paymentIntentId: string): Promise<PaymentIntentDTO> {
    throw new ServiceUnavailableError(
      'Payment provider is not configured. External payment confirmations are disabled.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }

  async refundPayment(_params: RefundPaymentParams): Promise<RefundDTO> {
    throw new ServiceUnavailableError(
      'Payment provider is not configured. External refunds are disabled.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }

  verifyWebhookSignature(_payload: string | Buffer, _signature: string, _secret?: string): boolean {
    return false;
  }

  parseWebhookEvent(_payload: string | Buffer): PaymentWebhookEventDTO {
    throw new ServiceUnavailableError(
      'Payment provider is not configured. Inbound webhooks cannot be processed.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }

  async createPayout(_params: CreatePayoutParams): Promise<PayoutDTO> {
    throw new ServiceUnavailableError(
      'Payment provider is not configured. Live payouts cannot be dispatched.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }

  async getPayoutStatus(_externalPayoutId: string): Promise<PayoutDTO> {
    throw new ServiceUnavailableError(
      'Payment provider is not configured.',
      'PAYMENT_PROVIDER_NOT_CONFIGURED',
    );
  }
}

export const defaultDisabledPaymentProvider = new DisabledPaymentProvider();
