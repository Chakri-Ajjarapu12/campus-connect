import {
  SeekerEarningsOverviewDTO,
  ProviderEscrowOverviewDTO,
  TransactionHistoryItemDTO,
  EscrowHoldingDTO,
  PayoutDTO,
  RequestPayoutDTO,
  PaymentIntentDTO,
  FinancialReconciliationReportDTO,
  WebhookProcessingStatus,
} from '@campusconnect/shared';

export interface ReleaseEscrowResult {
  escrow: EscrowHoldingDTO;
  journalEntryId: string;
  grossAmount: number;
  netWorkerAmount: number;
  platformFeeAmount: number;
}

export interface RefundEscrowResult {
  escrow: EscrowHoldingDTO;
  journalEntryId: string;
  refundedAmount: number;
}

export interface IFinancialService {
  getSeekerEarnings(seekerId: string): Promise<SeekerEarningsOverviewDTO>;
  getProviderEscrow(providerId: string): Promise<ProviderEscrowOverviewDTO>;
  getUserTransactions(userId: string): Promise<TransactionHistoryItemDTO[]>;
  reserveEscrowFunds(params: {
    taskId: string;
    providerId: string;
    amount: number;
    currency?: string;
  }): Promise<EscrowHoldingDTO>;
  releaseEscrowFunds(params: {
    taskId: string;
    seekerId?: string;
    grossAmount?: number;
    callerId?: string;
    isAdmin?: boolean;
  }): Promise<ReleaseEscrowResult>;
  refundEscrowFunds(params: {
    taskId: string;
    providerId: string;
    reason: string;
    isAdmin?: boolean;
  }): Promise<RefundEscrowResult>;
  requestPayout(seekerId: string, input: RequestPayoutDTO): Promise<PayoutDTO>;
  listUserPayouts(seekerId: string): Promise<PayoutDTO[]>;
  createPaymentIntent(params: {
    amount: number;
    currency?: string;
    taskId: string;
    providerId: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntentDTO>;
  handlePaymentWebhook(
    provider: string,
    rawPayload: string | Buffer,
    signature: string,
  ): Promise<{ eventId: string; status: WebhookProcessingStatus; message: string }>;
  getReconciliationReport(): Promise<FinancialReconciliationReportDTO>;
}
