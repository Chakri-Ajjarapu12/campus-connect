import crypto from 'crypto';
import {
  WalletDTO,
  LedgerAccountDTO,
  JournalEntryDTO,
  LedgerEntryDTO,
  EscrowHoldingDTO,
  PayoutDTO,
  PaymentWebhookEventDTO,
  TransactionHistoryItemDTO,
  FinancialReconciliationReportDTO,
  CreateJournalEntryInput,
  AccountType,
  JournalEventType,
  EscrowStatus,
  PayoutStatus,
  WebhookProcessingStatus,
  LedgerDirection,
  Money,
} from '@campusconnect/shared';
import {
  IFinancialRepository,
  CreateEscrowHoldingData,
  CreatePayoutData,
  CreateWebhookEventData,
  AtomicReserveEscrowInput,
  AtomicReleaseEscrowInput,
  AtomicRefundEscrowInput,
  AtomicPayoutInput,
} from '../contracts/IFinancialRepository';
import { FINANCIAL_CONFIG } from '../../config/financial';
import { AppError } from '../../errors/AppError';

export class InMemoryFinancialRepository implements IFinancialRepository {
  private wallets: Map<string, WalletDTO> = new Map();
  private accounts: Map<string, LedgerAccountDTO> = new Map();
  private journalEntries: JournalEntryDTO[] = [];
  private ledgerEntries: LedgerEntryDTO[] = [];
  private escrowHoldings: Map<string, EscrowHoldingDTO> = new Map();
  private payouts: Map<string, PayoutDTO> = new Map();
  private webhookEvents: Map<string, PaymentWebhookEventDTO> = new Map();
  private entryCounter = 1000n;

  constructor() {
    this.seedSystemAccounts();
  }

  private seedSystemAccounts(): void {
    const sys = FINANCIAL_CONFIG.SYSTEM_ACCOUNTS;
    for (const item of Object.values(sys)) {
      if (!this.accounts.has(item.code)) {
        this.accounts.set(item.code, {
          id: crypto.randomUUID(),
          accountCode: item.code,
          accountName: item.name,
          type: item.type,
          isSystem: true,
          currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  clearMemory(): void {
    this.wallets.clear();
    this.accounts.clear();
    this.journalEntries = [];
    this.ledgerEntries = [];
    this.escrowHoldings.clear();
    this.payouts.clear();
    this.webhookEvents.clear();
    this.entryCounter = 1000n;
    this.seedSystemAccounts();
  }

  // --------------------------------------------------------------------------
  // Wallet Operations
  // --------------------------------------------------------------------------

  async getOrCreateWallet(userId: string): Promise<WalletDTO> {
    const existing = this.wallets.get(userId);
    if (existing) return existing;

    const newWallet: WalletDTO = {
      id: crypto.randomUUID(),
      userId,
      availableBalance: 0.0,
      pendingBalance: 0.0,
      lifetimeEarnings: 0.0,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      updatedAt: new Date().toISOString(),
    };
    this.wallets.set(userId, newWallet);

    // Also ensure user has an associated ledger account
    await this.getUserAccount(userId);
    return newWallet;
  }

  async getWalletByUserId(userId: string): Promise<WalletDTO | null> {
    return this.wallets.get(userId) || null;
  }

  async updateWalletBalances(
    userId: string,
    availableDelta: number,
    pendingDelta: number,
    lifetimeDelta: number,
  ): Promise<WalletDTO> {
    const wallet = await this.getOrCreateWallet(userId);

    const newAvail = Money.fromNumber(wallet.availableBalance).add(
      Money.fromNumber(availableDelta),
    );
    const newPending = Money.fromNumber(wallet.pendingBalance).add(Money.fromNumber(pendingDelta));
    const newLifetime = Money.fromNumber(wallet.lifetimeEarnings).add(
      Money.fromNumber(lifetimeDelta),
    );

    if (newAvail.isNegative()) {
      throw new AppError(
        400,
        `Insufficient available funds. Available: $${wallet.availableBalance.toFixed(2)}, Requested reduction: $${Math.abs(availableDelta).toFixed(2)}`,
        'INSUFFICIENT_FUNDS',
      );
    }
    if (newPending.isNegative()) {
      throw new AppError(400, 'Wallet pending balance cannot be negative', 'INVALID_WALLET_STATE');
    }
    if (newLifetime.isNegative()) {
      throw new AppError(
        400,
        'Wallet lifetime earnings cannot be negative',
        'INVALID_WALLET_STATE',
      );
    }

    const updated: WalletDTO = {
      ...wallet,
      availableBalance: newAvail.toNumber(),
      pendingBalance: newPending.toNumber(),
      lifetimeEarnings: newLifetime.toNumber(),
      updatedAt: new Date().toISOString(),
    };
    this.wallets.set(userId, updated);
    return updated;
  }

  // --------------------------------------------------------------------------
  // Chart of Accounts & Double-Entry Journal
  // --------------------------------------------------------------------------

  async getOrCreateSystemAccount(
    code: string,
    name: string,
    type: AccountType,
  ): Promise<LedgerAccountDTO> {
    const existing = this.accounts.get(code);
    if (existing) return existing;

    const account: LedgerAccountDTO = {
      id: crypto.randomUUID(),
      accountCode: code,
      accountName: name,
      type,
      isSystem: true,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      createdAt: new Date().toISOString(),
    };
    this.accounts.set(code, account);
    return account;
  }

  async getUserAccount(userId: string): Promise<LedgerAccountDTO> {
    const code = `USER-${userId}-WALLET`;
    const existing = this.accounts.get(code);
    if (existing) return existing;

    const account: LedgerAccountDTO = {
      id: crypto.randomUUID(),
      accountCode: code,
      accountName: `User Wallet Liability Account (${userId.slice(0, 8)})`,
      type: AccountType.LIABILITY,
      userId,
      isSystem: false,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      createdAt: new Date().toISOString(),
    };
    this.accounts.set(code, account);
    return account;
  }

  async createJournalEntry(input: CreateJournalEntryInput): Promise<JournalEntryDTO> {
    // 1. Idempotency Check
    const existing = await this.findJournalEntryByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      return existing;
    }

    if (!input.lines || input.lines.length < 2) {
      throw new AppError(
        400,
        'A valid journal entry requires at least two balanced ledger lines',
        'INVALID_JOURNAL_ENTRY',
      );
    }

    const currency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
    let totalDebit = Money.zero(currency);
    let totalCredit = Money.zero(currency);

    // 2. Validate Lines & Accounts
    const validatedLines: Array<{
      account: LedgerAccountDTO;
      direction: LedgerDirection;
      amount: Money;
    }> = [];

    for (const line of input.lines) {
      const money = Money.fromNumber(line.amount, currency);
      if (money.isZero() || money.isNegative()) {
        throw new AppError(
          400,
          `Ledger entry amount must be strictly positive (got: $${line.amount})`,
          'INVALID_LEDGER_AMOUNT',
        );
      }

      const account = this.accounts.get(line.accountCode);
      if (!account) {
        throw new AppError(
          400,
          `Ledger account "${line.accountCode}" does not exist in chart of accounts`,
          'ACCOUNT_NOT_FOUND',
        );
      }

      if (account.currency && account.currency.toUpperCase() !== currency) {
        throw new AppError(
          400,
          `Account currency (${account.currency}) does not match transaction currency (${currency})`,
          'CURRENCY_MISMATCH',
        );
      }

      if (line.direction === LedgerDirection.DEBIT) {
        totalDebit = totalDebit.add(money);
      } else if (line.direction === LedgerDirection.CREDIT) {
        totalCredit = totalCredit.add(money);
      } else {
        throw new AppError(400, `Invalid ledger direction: ${line.direction}`, 'INVALID_DIRECTION');
      }

      validatedLines.push({ account, direction: line.direction, amount: money });
    }

    // 3. Strict Double-Entry Balance Verification
    if (!totalDebit.equals(totalCredit)) {
      throw new AppError(
        400,
        `Unbalanced journal entry: Total Debits ($${totalDebit.toFixed(2)}) do not match Total Credits ($${totalCredit.toFixed(2)})`,
        'UNBALANCED_JOURNAL_ENTRY',
      );
    }

    // 4. Record Immutable Journal Entry
    this.entryCounter += 1n;
    const journalId = crypto.randomUUID();
    const createdDate = new Date().toISOString();

    const createdLines: LedgerEntryDTO[] = validatedLines.map((vl) => {
      const entryId = crypto.randomUUID();
      const entry: LedgerEntryDTO = {
        id: entryId,
        journalEntryId: journalId,
        accountId: vl.account.id,
        accountCode: vl.account.accountCode,
        accountName: vl.account.accountName,
        direction: vl.direction,
        amount: vl.amount.toNumber(),
        currency,
        createdAt: createdDate,
      };
      this.ledgerEntries.push(entry);
      return entry;
    });

    const journalEntry: JournalEntryDTO = {
      id: journalId,
      entryNumber: this.entryCounter.toString(),
      eventType: input.eventType,
      relatedTaskId: input.relatedTaskId || null,
      idempotencyKey: input.idempotencyKey,
      description: input.description,
      currency,
      createdAt: createdDate,
      lines: createdLines,
    };

    this.journalEntries.push(journalEntry);
    return journalEntry;
  }

  async findJournalEntryByIdempotencyKey(key: string): Promise<JournalEntryDTO | null> {
    return this.journalEntries.find((j) => j.idempotencyKey === key) || null;
  }

  async listJournalEntries(limit = 100): Promise<JournalEntryDTO[]> {
    return this.journalEntries.slice(-limit).reverse();
  }

  async listUserTransactionHistory(userId: string): Promise<TransactionHistoryItemDTO[]> {
    const userAccountCode = `USER-${userId}-WALLET`;
    const userAccount = this.accounts.get(userAccountCode);
    if (!userAccount) return [];

    const userLines = this.ledgerEntries.filter((l) => l.accountId === userAccount.id);

    return userLines.map((line) => {
      const parentJournal = this.journalEntries.find((j) => j.id === line.journalEntryId);
      return {
        id: line.id,
        journalEntryId: line.journalEntryId,
        entryNumber: parentJournal ? parentJournal.entryNumber.toString() : '0',
        eventType: parentJournal ? parentJournal.eventType : ('' as unknown as JournalEventType),
        description: parentJournal ? parentJournal.description : 'Ledger Entry',
        direction: line.direction,
        amount: line.amount,
        currency: line.currency,
        relatedTaskId: parentJournal ? parentJournal.relatedTaskId : null,
        createdAt: line.createdAt,
      };
    });
  }

  // --------------------------------------------------------------------------
  // Escrow Holdings
  // --------------------------------------------------------------------------

  async createEscrowHolding(data: CreateEscrowHoldingData): Promise<EscrowHoldingDTO> {
    const existing = this.escrowHoldings.get(data.taskId);
    if (existing) {
      return existing;
    }

    const holding: EscrowHoldingDTO = {
      id: crypto.randomUUID(),
      taskId: data.taskId,
      providerId: data.providerId,
      seekerId: data.seekerId || null,
      grossAmount: data.grossAmount,
      platformFee: data.platformFee,
      netAmount: data.netAmount,
      status: data.status || EscrowStatus.RESERVED,
      currency: (data.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase(),
      reservedAt: new Date().toISOString(),
      releasedAt: null,
    };
    this.escrowHoldings.set(data.taskId, holding);
    return holding;
  }

  async findEscrowHoldingByTaskId(taskId: string): Promise<EscrowHoldingDTO | null> {
    return this.escrowHoldings.get(taskId) || null;
  }

  async updateEscrowHoldingStatus(
    id: string,
    status: EscrowStatus,
    releasedAt?: Date,
  ): Promise<EscrowHoldingDTO> {
    for (const [taskId, holding] of this.escrowHoldings.entries()) {
      if (holding.id === id) {
        const updated: EscrowHoldingDTO = {
          ...holding,
          status,
          releasedAt: releasedAt ? releasedAt.toISOString() : holding.releasedAt,
        };
        this.escrowHoldings.set(taskId, updated);
        return updated;
      }
    }
    throw new AppError(404, 'Escrow holding record not found', 'ESCROW_NOT_FOUND');
  }

  async listEscrowHoldingsByProvider(providerId: string): Promise<EscrowHoldingDTO[]> {
    const list: EscrowHoldingDTO[] = [];
    for (const holding of this.escrowHoldings.values()) {
      if (holding.providerId === providerId) {
        list.push(holding);
      }
    }
    return list.sort((a, b) => new Date(b.reservedAt).getTime() - new Date(a.reservedAt).getTime());
  }

  // --------------------------------------------------------------------------
  // Payouts
  // --------------------------------------------------------------------------

  async createPayout(data: CreatePayoutData): Promise<PayoutDTO> {
    const existing = await this.findPayoutByIdempotencyKey(data.idempotencyKey);
    if (existing) return existing;

    const payout: PayoutDTO = {
      id: crypto.randomUUID(),
      userId: data.userId,
      amount: data.amount,
      currency: (data.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase(),
      payoutMethod: data.payoutMethod,
      destinationDetails: data.destinationDetails,
      status: PayoutStatus.REQUESTED,
      failureReason: null,
      transactionReference: null,
      idempotencyKey: data.idempotencyKey,
      requestedAt: new Date().toISOString(),
      processedAt: null,
    };

    this.payouts.set(payout.id, payout);
    return payout;
  }

  async findPayoutById(id: string): Promise<PayoutDTO | null> {
    return this.payouts.get(id) || null;
  }

  async findPayoutByIdempotencyKey(key: string): Promise<PayoutDTO | null> {
    for (const p of this.payouts.values()) {
      if (p.idempotencyKey === key) return p;
    }
    return null;
  }

  async updatePayoutStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutDTO> {
    const existing = this.payouts.get(id);
    if (!existing) {
      throw new AppError(404, 'Payout record not found', 'PAYOUT_NOT_FOUND');
    }

    const updated: PayoutDTO = {
      ...existing,
      status,
      failureReason: failureReason || existing.failureReason,
      processedAt:
        status === PayoutStatus.COMPLETED || status === PayoutStatus.FAILED
          ? new Date().toISOString()
          : existing.processedAt,
    };
    this.payouts.set(id, updated);
    return updated;
  }

  async listPayoutsByUser(userId: string): Promise<PayoutDTO[]> {
    const list: PayoutDTO[] = [];
    for (const p of this.payouts.values()) {
      if (p.userId === userId) {
        list.push(p);
      }
    }
    return list.sort(
      (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime(),
    );
  }

  // --------------------------------------------------------------------------
  // Payment Webhook Events
  // --------------------------------------------------------------------------

  async createPaymentWebhookEvent(data: CreateWebhookEventData): Promise<PaymentWebhookEventDTO> {
    const existing = await this.findPaymentWebhookEvent(data.provider, data.eventId);
    if (existing) return existing;

    const event: PaymentWebhookEventDTO = {
      id: crypto.randomUUID(),
      provider: data.provider,
      eventId: data.eventId,
      eventType: data.eventType,
      isSignatureVerified: data.isSignatureVerified ?? false,
      processedStatus: WebhookProcessingStatus.PENDING,
      errorMessage: null,
      createdAt: new Date().toISOString(),
    };

    this.webhookEvents.set(`${data.provider}:${data.eventId}`, event);
    return event;
  }

  async findPaymentWebhookEvent(
    provider: string,
    eventId: string,
  ): Promise<PaymentWebhookEventDTO | null> {
    return this.webhookEvents.get(`${provider}:${eventId}`) || null;
  }

  async updatePaymentWebhookEvent(
    id: string,
    status: WebhookProcessingStatus,
    errorMessage?: string,
  ): Promise<PaymentWebhookEventDTO> {
    for (const [key, ev] of this.webhookEvents.entries()) {
      if (ev.id === id) {
        const updated: PaymentWebhookEventDTO = {
          ...ev,
          processedStatus: status,
          errorMessage: errorMessage || null,
        };
        this.webhookEvents.set(key, updated);
        return updated;
      }
    }
    throw new AppError(404, 'Webhook event record not found', 'WEBHOOK_NOT_FOUND');
  }

  // --------------------------------------------------------------------------
  // Atomic Operations
  // --------------------------------------------------------------------------

  async atomicReserveEscrow(input: AtomicReserveEscrowInput): Promise<EscrowHoldingDTO> {
    const walletsSnapshot = new Map(this.wallets);
    const accountsSnapshot = new Map(this.accounts);
    const holdingsSnapshot = new Map(this.escrowHoldings);
    const journalsSnapshot = [...this.journalEntries];
    const ledgersSnapshot = [...this.ledgerEntries];
    const counterSnapshot = this.entryCounter;

    try {
      const currency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      if (currency !== FINANCIAL_CONFIG.DEFAULT_CURRENCY) {
        throw new AppError(
          400,
          `Unsupported currency: ${currency}. Single-currency baseline is ${FINANCIAL_CONFIG.DEFAULT_CURRENCY}.`,
          'CURRENCY_MISMATCH',
        );
      }

      const existingHolding = await this.findEscrowHoldingByTaskId(input.taskId);
      if (existingHolding && existingHolding.status === EscrowStatus.RESERVED) {
        return existingHolding;
      }

      await this.getOrCreateSystemAccount(
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.name,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.type,
      );
      await this.getOrCreateSystemAccount(
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
      );

      const holding = await this.createEscrowHolding({
        taskId: input.taskId,
        providerId: input.providerId,
        seekerId: input.seekerId,
        grossAmount: input.grossAmount,
        platformFee: input.platformFee,
        netAmount: input.netAmount,
        currency,
        status: EscrowStatus.RESERVED,
      });

      await this.createJournalEntry({
        eventType: JournalEventType.BALANCE_RESERVATION,
        relatedTaskId: input.taskId,
        idempotencyKey: input.idempotencyKey,
        description: input.description,
        currency: input.currency,
        lines: [
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
            direction: LedgerDirection.DEBIT,
            amount: input.grossAmount,
          },
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
            direction: LedgerDirection.CREDIT,
            amount: input.grossAmount,
          },
        ],
      });

      return holding;
    } catch (err) {
      this.wallets = walletsSnapshot;
      this.accounts = accountsSnapshot;
      this.escrowHoldings = holdingsSnapshot;
      this.journalEntries = journalsSnapshot;
      this.ledgerEntries = ledgersSnapshot;
      this.entryCounter = counterSnapshot;
      throw err;
    }
  }

  async atomicReleaseEscrow(
    input: AtomicReleaseEscrowInput,
  ): Promise<{ escrow: EscrowHoldingDTO; journal: JournalEntryDTO }> {
    const walletsSnapshot = new Map(this.wallets);
    const accountsSnapshot = new Map(this.accounts);
    const holdingsSnapshot = new Map(this.escrowHoldings);
    const journalsSnapshot = [...this.journalEntries];
    const ledgersSnapshot = [...this.ledgerEntries];
    const counterSnapshot = this.entryCounter;

    try {
      const holding =
        this.escrowHoldings.get(input.taskId) ||
        Array.from(this.escrowHoldings.values()).find((h) => h.id === input.holdingId);
      if (!holding) {
        throw new AppError(404, 'Escrow holding not found', 'ESCROW_NOT_FOUND');
      }
      if (holding.status === EscrowStatus.RELEASED) {
        throw new AppError(409, 'Escrow funds already released', 'ESCROW_ALREADY_RELEASED');
      }
      if (holding.status !== EscrowStatus.RESERVED) {
        throw new AppError(
          400,
          `Cannot release escrow holding in status ${holding.status}`,
          'INVALID_ESCROW_STATUS',
        );
      }
      const releaseCurrency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      if (
        (holding.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase() !== releaseCurrency
      ) {
        throw new AppError(
          400,
          `Currency mismatch: holding is in ${holding.currency}, requested release in ${releaseCurrency}`,
          'CURRENCY_MISMATCH',
        );
      }

      const wallet = await this.getOrCreateWallet(input.seekerId);
      if (wallet.currency.toUpperCase() !== releaseCurrency) {
        throw new AppError(
          400,
          `Currency mismatch: worker wallet is in ${wallet.currency}, released escrow in ${releaseCurrency}`,
          'CURRENCY_MISMATCH',
        );
      }

      await this.getOrCreateSystemAccount(
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
      );
      await this.getOrCreateSystemAccount(
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.code,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.name,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.type,
      );
      const workerAccount = await this.getUserAccount(input.seekerId);

      const journal = await this.createJournalEntry({
        eventType: JournalEventType.PAYMENT_RELEASE,
        relatedTaskId: input.taskId,
        idempotencyKey: input.idempotencyKey,
        description: input.description,
        currency: input.currency,
        lines: [
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
            direction: LedgerDirection.DEBIT,
            amount: input.grossAmount,
          },
          {
            accountCode: workerAccount.accountCode,
            direction: LedgerDirection.CREDIT,
            amount: input.netAmount,
          },
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.code,
            direction: LedgerDirection.CREDIT,
            amount: input.platformFee,
          },
        ],
      });

      await this.updateWalletBalances(input.seekerId, input.netAmount, 0, input.netAmount);

      const updatedHolding = await this.updateEscrowHoldingStatus(
        holding.id,
        EscrowStatus.RELEASED,
        new Date(),
      );

      return {
        escrow: updatedHolding,
        journal,
      };
    } catch (err) {
      this.wallets = walletsSnapshot;
      this.accounts = accountsSnapshot;
      this.escrowHoldings = holdingsSnapshot;
      this.journalEntries = journalsSnapshot;
      this.ledgerEntries = ledgersSnapshot;
      this.entryCounter = counterSnapshot;
      throw err;
    }
  }

  async atomicRefundEscrow(
    input: AtomicRefundEscrowInput,
  ): Promise<{ escrow: EscrowHoldingDTO; journal: JournalEntryDTO }> {
    const accountsSnapshot = new Map(this.accounts);
    const holdingsSnapshot = new Map(this.escrowHoldings);
    const journalsSnapshot = [...this.journalEntries];
    const ledgersSnapshot = [...this.ledgerEntries];
    const counterSnapshot = this.entryCounter;

    try {
      const holding =
        this.escrowHoldings.get(input.taskId) ||
        Array.from(this.escrowHoldings.values()).find((h) => h.id === input.holdingId);
      if (!holding) {
        throw new AppError(404, 'Escrow holding not found', 'ESCROW_NOT_FOUND');
      }
      if (holding.status !== EscrowStatus.RESERVED) {
        throw new AppError(
          400,
          `Cannot refund holding in status ${holding.status}`,
          'INVALID_ESCROW_STATUS',
        );
      }
      const refundCurrency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      if (
        (holding.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase() !== refundCurrency
      ) {
        throw new AppError(
          400,
          `Currency mismatch: holding is in ${holding.currency}, requested refund in ${refundCurrency}`,
          'CURRENCY_MISMATCH',
        );
      }

      const journal = await this.createJournalEntry({
        eventType: JournalEventType.PAYMENT_REFUND,
        relatedTaskId: input.taskId,
        idempotencyKey: input.idempotencyKey,
        description: input.description,
        currency: input.currency,
        lines: [
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
            direction: LedgerDirection.DEBIT,
            amount: input.grossAmount,
          },
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
            direction: LedgerDirection.CREDIT,
            amount: input.grossAmount,
          },
        ],
      });

      const updatedHolding = await this.updateEscrowHoldingStatus(
        holding.id,
        EscrowStatus.REFUNDED,
      );

      return {
        escrow: updatedHolding,
        journal,
      };
    } catch (err) {
      this.accounts = accountsSnapshot;
      this.escrowHoldings = holdingsSnapshot;
      this.journalEntries = journalsSnapshot;
      this.ledgerEntries = ledgersSnapshot;
      this.entryCounter = counterSnapshot;
      throw err;
    }
  }

  async atomicRequestPayout(input: AtomicPayoutInput): Promise<PayoutDTO> {
    const walletsSnapshot = new Map(this.wallets);
    const accountsSnapshot = new Map(this.accounts);
    const payoutsSnapshot = new Map(this.payouts);
    const journalsSnapshot = [...this.journalEntries];
    const ledgersSnapshot = [...this.ledgerEntries];
    const counterSnapshot = this.entryCounter;

    try {
      if (input.idempotencyKey) {
        const existing = await this.findPayoutByIdempotencyKey(input.idempotencyKey);
        if (existing) {
          if (existing.userId !== input.userId) {
            throw new AppError(
              409,
              'Idempotency key belongs to another user or transaction',
              'IDEMPOTENCY_CONFLICT',
            );
          }
          return existing;
        }
      }

      const payoutCurrency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      const wallet = await this.getOrCreateWallet(input.userId);
      if (wallet.currency.toUpperCase() !== payoutCurrency) {
        throw new AppError(
          400,
          `Currency mismatch: wallet is in ${wallet.currency}, requested payout in ${payoutCurrency}`,
          'CURRENCY_MISMATCH',
        );
      }
      const available = Money.fromNumber(wallet.availableBalance, payoutCurrency);
      const amount = Money.fromNumber(input.amount, payoutCurrency);

      if (available.isLessThan(amount)) {
        throw new AppError(
          400,
          `Insufficient available balance ($${available.toFixed(2)}) for payout of $${amount.toFixed(2)}`,
          'INSUFFICIENT_FUNDS',
        );
      }

      await this.updateWalletBalances(input.userId, -amount.toNumber(), 0, 0);

      const workerAccount = await this.getUserAccount(input.userId);
      await this.getOrCreateSystemAccount(
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.code,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.name,
        FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.type,
      );

      await this.createJournalEntry({
        eventType: JournalEventType.PAYOUT_DISBURSEMENT,
        idempotencyKey: `payout-disburse-${input.idempotencyKey}`,
        description: `Disbursement payout of $${amount.toFixed(2)} via ${input.payoutMethod}`,
        currency: input.currency,
        lines: [
          {
            accountCode: workerAccount.accountCode,
            direction: LedgerDirection.DEBIT,
            amount: amount.toNumber(),
          },
          {
            accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.code,
            direction: LedgerDirection.CREDIT,
            amount: amount.toNumber(),
          },
        ],
      });

      const payout = await this.createPayout({
        userId: input.userId,
        amount: amount.toNumber(),
        currency: payoutCurrency,
        payoutMethod: input.payoutMethod,
        destinationDetails: input.destinationDetails,
        idempotencyKey: input.idempotencyKey,
      });

      return payout;
    } catch (err) {
      this.wallets = walletsSnapshot;
      this.accounts = accountsSnapshot;
      this.payouts = payoutsSnapshot;
      this.journalEntries = journalsSnapshot;
      this.ledgerEntries = ledgersSnapshot;
      this.entryCounter = counterSnapshot;
      throw err;
    }
  }

  // --------------------------------------------------------------------------
  // Reconciliation & Ledger Integrity
  // --------------------------------------------------------------------------

  async reconcileWalletBalances(userId: string): Promise<{
    recordedAvailable: number;
    calculatedAvailable: number;
    difference: number;
  }> {
    const wallet = await this.getOrCreateWallet(userId);
    const userAccountCode = `USER-${userId}-WALLET`;
    const userAccount = this.accounts.get(userAccountCode);

    if (!userAccount) {
      return {
        recordedAvailable: wallet.availableBalance,
        calculatedAvailable: 0,
        difference: wallet.availableBalance,
      };
    }

    if (wallet.currency.toUpperCase() !== userAccount.currency.toUpperCase()) {
      throw new AppError(
        400,
        `Wallet currency (${wallet.currency}) does not match ledger account currency (${userAccount.currency})`,
        'CURRENCY_MISMATCH',
      );
    }

    // In double-entry from platform's perspective:
    // USER-WALLET is a Liability.
    // Credits increase the liability (user balance increases).
    // Debits decrease the liability (user balance decreases/withdrawn).
    let netLiability = Money.zero(userAccount.currency);
    for (const line of this.ledgerEntries) {
      if (line.accountId === userAccount.id) {
        if (line.currency && line.currency.toUpperCase() !== userAccount.currency.toUpperCase()) {
          throw new AppError(
            400,
            `Ledger entry currency (${line.currency}) does not match account currency (${userAccount.currency})`,
            'CURRENCY_MISMATCH',
          );
        }
        const amount = Money.fromNumber(line.amount, userAccount.currency);
        if (line.direction === LedgerDirection.CREDIT) {
          netLiability = netLiability.add(amount);
        } else {
          netLiability = netLiability.subtract(amount);
        }
      }
    }

    const recordedMoney = Money.fromNumber(wallet.availableBalance, wallet.currency);
    const diff = recordedMoney.subtract(netLiability);

    return {
      recordedAvailable: recordedMoney.toNumber(),
      calculatedAvailable: netLiability.toNumber(),
      difference: diff.toNumber(),
    };
  }

  async verifyLedgerIntegrity(): Promise<FinancialReconciliationReportDTO> {
    let totalDebits = Money.zero();
    let totalCredits = Money.zero();

    for (const line of this.ledgerEntries) {
      const amt = Money.fromNumber(line.amount);
      if (line.direction === LedgerDirection.DEBIT) {
        totalDebits = totalDebits.add(amt);
      } else {
        totalCredits = totalCredits.add(amt);
      }
    }

    const imbalance = totalDebits.subtract(totalCredits);
    const isGloballyBalanced = imbalance.isZero();

    // Check all wallets
    const discrepancies: Array<{
      userId: string;
      recordedBalance: number;
      ledgerCalculatedBalance: number;
      difference: number;
    }> = [];
    let negativeWallets = 0;

    for (const [userId, wallet] of this.wallets.entries()) {
      if (wallet.availableBalance < 0 || wallet.pendingBalance < 0) {
        negativeWallets++;
      }
      const recon = await this.reconcileWalletBalances(userId);
      if (Math.abs(recon.difference) > 0.001) {
        discrepancies.push({
          userId,
          recordedBalance: recon.recordedAvailable,
          ledgerCalculatedBalance: recon.calculatedAvailable,
          difference: recon.difference,
        });
      }
    }

    // Escrow audit
    let activeReserved = Money.zero();
    let totalReleased = Money.zero();
    for (const h of this.escrowHoldings.values()) {
      if (h.status === EscrowStatus.RESERVED) {
        activeReserved = activeReserved.add(Money.fromNumber(h.grossAmount));
      } else if (h.status === EscrowStatus.RELEASED) {
        totalReleased = totalReleased.add(Money.fromNumber(h.grossAmount));
      }
    }

    return {
      asOf: new Date().toISOString(),
      totalJournalsAudited: this.journalEntries.length,
      isGloballyBalanced,
      totalDebits: totalDebits.toNumber(),
      totalCredits: totalCredits.toNumber(),
      imbalanceAmount: Math.abs(imbalance.toNumber()),
      walletAudit: {
        totalWalletsAudited: this.wallets.size,
        walletsWithNegativeBalance: negativeWallets,
        discrepancies,
      },
      escrowAudit: {
        totalHoldings: this.escrowHoldings.size,
        activeReservedAmount: activeReserved.toNumber(),
        totalReleasedAmount: totalReleased.toNumber(),
      },
    };
  }
}
