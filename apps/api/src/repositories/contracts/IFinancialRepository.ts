import {
  WalletDTO,
  LedgerAccountDTO,
  JournalEntryDTO,
  EscrowHoldingDTO,
  PayoutDTO,
  PaymentWebhookEventDTO,
  TransactionHistoryItemDTO,
  FinancialReconciliationReportDTO,
  CreateJournalEntryInput,
  PayoutDestinationDetails,
  AccountType,
  EscrowStatus,
  PayoutStatus,
  WebhookProcessingStatus,
} from '@campusconnect/shared';

export interface CreateEscrowHoldingData {
  taskId: string;
  providerId: string;
  seekerId?: string | null;
  grossAmount: number;
  platformFee: number;
  netAmount: number;
  status?: EscrowStatus;
}

export interface CreatePayoutData {
  userId: string;
  amount: number;
  payoutMethod: string;
  destinationDetails: PayoutDestinationDetails;
  idempotencyKey: string;
}

export interface CreateWebhookEventData {
  provider: string;
  eventId: string;
  eventType: string;
  payload: unknown;
  isSignatureVerified?: boolean;
}

export interface IFinancialRepository {
  // Wallet
  getOrCreateWallet(userId: string): Promise<WalletDTO>;
  getWalletByUserId(userId: string): Promise<WalletDTO | null>;
  updateWalletBalances(
    userId: string,
    availableDelta: number,
    pendingDelta: number,
    lifetimeDelta: number,
  ): Promise<WalletDTO>;

  // Ledger Accounts & Double-Entry Journal
  getOrCreateSystemAccount(
    code: string,
    name: string,
    type: AccountType,
  ): Promise<LedgerAccountDTO>;
  getUserAccount(userId: string): Promise<LedgerAccountDTO>;
  createJournalEntry(input: CreateJournalEntryInput): Promise<JournalEntryDTO>;
  findJournalEntryByIdempotencyKey(key: string): Promise<JournalEntryDTO | null>;
  listJournalEntries(limit?: number): Promise<JournalEntryDTO[]>;
  listUserTransactionHistory(userId: string): Promise<TransactionHistoryItemDTO[]>;

  // Escrow Holdings
  createEscrowHolding(data: CreateEscrowHoldingData): Promise<EscrowHoldingDTO>;
  findEscrowHoldingByTaskId(taskId: string): Promise<EscrowHoldingDTO | null>;
  updateEscrowHoldingStatus(
    id: string,
    status: EscrowStatus,
    releasedAt?: Date,
  ): Promise<EscrowHoldingDTO>;
  listEscrowHoldingsByProvider(providerId: string): Promise<EscrowHoldingDTO[]>;

  // Payouts
  createPayout(data: CreatePayoutData): Promise<PayoutDTO>;
  findPayoutById(id: string): Promise<PayoutDTO | null>;
  findPayoutByIdempotencyKey(key: string): Promise<PayoutDTO | null>;
  updatePayoutStatus(id: string, status: PayoutStatus, failureReason?: string): Promise<PayoutDTO>;
  listPayoutsByUser(userId: string): Promise<PayoutDTO[]>;

  // Payment Webhook Events (Audit Log & Idempotency)
  createPaymentWebhookEvent(data: CreateWebhookEventData): Promise<PaymentWebhookEventDTO>;
  findPaymentWebhookEvent(
    provider: string,
    eventId: string,
  ): Promise<PaymentWebhookEventDTO | null>;
  updatePaymentWebhookEvent(
    id: string,
    status: WebhookProcessingStatus,
    errorMessage?: string,
  ): Promise<PaymentWebhookEventDTO>;

  // Integrity & Reconciliation
  reconcileWalletBalances(userId: string): Promise<{
    recordedAvailable: number;
    calculatedAvailable: number;
    difference: number;
  }>;
  verifyLedgerIntegrity(): Promise<FinancialReconciliationReportDTO>;

  // Development & Test Utilities
  clearMemory?(): void;
}
