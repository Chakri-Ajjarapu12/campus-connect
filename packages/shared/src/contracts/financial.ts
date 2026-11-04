import {
  AccountType,
  JournalEventType,
  LedgerDirection,
  EscrowStatus,
  PayoutStatus,
  WebhookProcessingStatus,
} from '../enums/financial';

export interface WalletDTO {
  id: string;
  userId: string;
  availableBalance: number;
  pendingBalance: number;
  lifetimeEarnings: number;
  currency: string;
  updatedAt: string;
}

export interface LedgerAccountDTO {
  id: string;
  accountCode: string;
  accountName: string;
  type: AccountType;
  userId?: string | null;
  isSystem: boolean;
  currency: string;
  createdAt: string;
}

export interface LedgerEntryDTO {
  id: string;
  journalEntryId: string;
  accountId: string;
  accountCode?: string;
  accountName?: string;
  direction: LedgerDirection;
  amount: number;
  currency: string;
  createdAt: string;
}

export interface JournalEntryDTO {
  id: string;
  entryNumber: number | string;
  eventType: JournalEventType;
  relatedTaskId?: string | null;
  idempotencyKey: string;
  description: string;
  currency: string;
  createdAt: string;
  lines: LedgerEntryDTO[];
}

export interface CreateJournalEntryInput {
  eventType: JournalEventType;
  relatedTaskId?: string;
  idempotencyKey: string;
  description: string;
  currency?: string;
  lines: Array<{
    accountCode: string;
    direction: LedgerDirection;
    amount: number;
  }>;
}

export interface EscrowHoldingDTO {
  id: string;
  taskId: string;
  taskTitle?: string;
  providerId: string;
  seekerId?: string | null;
  seekerName?: string | null;
  grossAmount: number;
  platformFee: number;
  netAmount: number;
  status: EscrowStatus;
  currency: string;
  reservedAt: string;
  releasedAt?: string | null;
}

export interface PayoutDestinationDetails {
  method: 'DIRECT_DEPOSIT' | 'VENMO' | 'ZELLE';
  bankName?: string;
  accountLast4?: string;
  handleOrEmail?: string;
  routingNumberMasked?: string;
}

export interface PayoutDTO {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  payoutMethod: string;
  destinationDetails: PayoutDestinationDetails;
  status: PayoutStatus;
  failureReason?: string | null;
  transactionReference?: string | null;
  idempotencyKey: string;
  requestedAt: string;
  processedAt?: string | null;
}

export interface RequestPayoutDTO {
  amount: number;
  payoutMethod: 'DIRECT_DEPOSIT' | 'VENMO' | 'ZELLE';
  destinationDetails: PayoutDestinationDetails;
  idempotencyKey?: string;
}

export interface PaymentWebhookEventDTO {
  id: string;
  provider: string;
  eventId: string;
  eventType: string;
  isSignatureVerified: boolean;
  processedStatus: WebhookProcessingStatus;
  errorMessage?: string | null;
  createdAt: string;
}

// User-facing Overview DTOs
export interface SeekerEarningsOverviewDTO {
  wallet: WalletDTO;
  availableToWithdraw: number;
  pendingInEscrow: number;
  lifetimeEarnings: number;
  currency: string;
  recentTransactions: TransactionHistoryItemDTO[];
  recentPayouts: PayoutDTO[];
  gatewayIntegrationStatus: 'PREPARATION_MODE' | 'ENABLED';
}

export interface ProviderEscrowOverviewDTO {
  totalReservedFunds: number;
  activeContractsCount: number;
  settledLiabilities: number;
  currency: string;
  holdings: EscrowHoldingDTO[];
  gatewayIntegrationStatus: 'PREPARATION_MODE' | 'ENABLED';
}

export interface TransactionHistoryItemDTO {
  id: string;
  journalEntryId: string;
  entryNumber: string;
  eventType: JournalEventType;
  description: string;
  direction: 'CREDIT' | 'DEBIT';
  amount: number;
  currency: string;
  relatedTaskId?: string | null;
  createdAt: string;
}

export interface FinancialReconciliationReportDTO {
  asOf: string;
  totalJournalsAudited: number;
  isGloballyBalanced: boolean;
  totalDebits: number;
  totalCredits: number;
  imbalanceAmount: number;
  walletAudit: {
    totalWalletsAudited: number;
    walletsWithNegativeBalance: number;
    discrepancies: Array<{
      userId: string;
      recordedBalance: number;
      ledgerCalculatedBalance: number;
      difference: number;
    }>;
  };
  escrowAudit: {
    totalHoldings: number;
    activeReservedAmount: number;
    totalReleasedAmount: number;
  };
}

// Payment Provider Abstraction Types
export interface PaymentIntentDTO {
  id: string;
  amount: number;
  currency: string;
  status: 'REQUIRES_PAYMENT_METHOD' | 'REQUIRES_CONFIRMATION' | 'SUCCEEDED' | 'CANCELLED';
  clientSecret?: string;
  metadata?: Record<string, string>;
}

export interface CreatePaymentIntentDTO {
  amount: number;
  currency?: string;
  taskId: string;
  providerId: string;
  idempotencyKey: string;
}

export interface RefundDTO {
  id: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  reason?: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
}
