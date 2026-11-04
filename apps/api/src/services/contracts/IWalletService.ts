export interface WalletBalanceDTO {
  userId: string;
  availableBalanceCoins: number;
  escrowLockedCoins: number;
  currency: string;
}

export interface LedgerTransactionDTO {
  id: string;
  transactionType: 'ESCROW_HOLD' | 'ESCROW_RELEASE' | 'REFUND' | 'TOPUP' | 'PAYOUT';
  amountCoins: number;
  fromWalletId?: string;
  toWalletId?: string;
  taskId?: string;
  createdAt: Date;
}

export interface CreateEscrowHoldInput {
  taskId: string;
  payerId: string;
  amountCoins: number;
}

export interface IWalletService {
  getBalance(userId: string): Promise<WalletBalanceDTO>;
  holdInEscrow(input: CreateEscrowHoldInput): Promise<LedgerTransactionDTO>;
  releaseEscrow(taskId: string, workerId: string): Promise<LedgerTransactionDTO>;
  refundEscrow(taskId: string, reason: string): Promise<LedgerTransactionDTO>;
  getLedgerHistory(userId: string): Promise<LedgerTransactionDTO[]>;
}
