import {
  PaymentIntentDTO,
  RefundDTO,
  PaymentWebhookEventDTO,
  PayoutDTO,
  PayoutDestinationDetails,
} from '@campusconnect/shared';

export interface CreatePaymentIntentParams {
  amount: number;
  currency: string;
  taskId: string;
  providerId: string;
  metadata?: Record<string, string>;
}

export interface RefundPaymentParams {
  paymentIntentId: string;
  amount?: number;
  reason?: string;
}

export interface IPaymentProvider {
  createPaymentIntent(params: CreatePaymentIntentParams): Promise<PaymentIntentDTO>;
  confirmPaymentIntent(paymentIntentId: string): Promise<PaymentIntentDTO>;
  refundPayment(params: RefundPaymentParams): Promise<RefundDTO>;
  verifyWebhookSignature(payload: string | Buffer, signature: string, secret?: string): boolean;
  parseWebhookEvent(payload: string | Buffer): PaymentWebhookEventDTO;
}

export interface CreatePayoutParams {
  userId: string;
  amount: number;
  currency: string;
  payoutMethod: string;
  destinationDetails: PayoutDestinationDetails;
  idempotencyKey: string;
}

export interface IPayoutProvider {
  createPayout(params: CreatePayoutParams): Promise<PayoutDTO>;
  getPayoutStatus(externalPayoutId: string): Promise<PayoutDTO>;
}
