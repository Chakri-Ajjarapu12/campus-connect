import { PrismaClient, Prisma } from '@prisma/client';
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
import { prisma } from '../../config/db';
import { FINANCIAL_CONFIG } from '../../config/financial';
import { AppError } from '../../errors/AppError';
import { logger } from '../../utils/logger';

export class PrismaFinancialRepository implements IFinancialRepository {
  private db: PrismaClient;

  constructor(client: PrismaClient = prisma) {
    this.db = client;
  }

  private handleDbError(error: unknown): never {
    if (error instanceof AppError) throw error;
    logger.error('Prisma Financial Database Operation Failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw new AppError(
      503,
      'Database service is temporarily unavailable. Please try again later.',
      'DATABASE_UNAVAILABLE',
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  private mapWallet(w: any): WalletDTO {
    return {
      id: w.id,
      userId: w.userId,
      availableBalance: Number(w.availableBalance),
      pendingBalance: Number(w.pendingBalance),
      lifetimeEarnings: Number(w.lifetimeEarnings),
      currency: w.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      updatedAt: w.updatedAt.toISOString(),
    };
  }

  private mapAccount(a: any): LedgerAccountDTO {
    return {
      id: a.id,
      accountCode: a.accountCode,
      accountName: a.accountName,
      type: a.type as AccountType,
      userId: a.userId || null,
      isSystem: a.isSystem,
      currency: a.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      createdAt: a.createdAt.toISOString(),
    };
  }

  private mapJournalEntry(j: any): JournalEntryDTO {
    return {
      id: j.id,
      entryNumber: j.entryNumber.toString(),
      eventType: j.eventType as unknown as JournalEventType,
      relatedTaskId: j.relatedTaskId || null,
      idempotencyKey: j.idempotencyKey,
      description: j.description,
      currency: j.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      createdAt: j.createdAt.toISOString(),
      lines: (j.lines || []).map((l: any) => ({
        id: l.id,
        journalEntryId: l.journalEntryId,
        accountId: l.accountId,
        accountCode: l.account?.accountCode || '',
        accountName: l.account?.accountName || '',
        direction: l.direction as LedgerDirection,
        amount: Number(l.amount),
        currency: l.currency || j.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  }

  private mapEscrow(e: any): EscrowHoldingDTO {
    return {
      id: e.id,
      taskId: e.taskId,
      taskTitle: e.task?.title,
      providerId: e.providerId,
      seekerId: e.seekerId || null,
      seekerName: e.seeker?.profile
        ? `${e.seeker.profile.firstName} ${e.seeker.profile.lastName}`
        : null,
      grossAmount: Number(e.grossAmount),
      platformFee: Number(e.platformFee),
      netAmount: Number(e.netAmount),
      status: e.status as EscrowStatus,
      currency: e.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      reservedAt: e.reservedAt.toISOString(),
      releasedAt: e.releasedAt ? e.releasedAt.toISOString() : null,
    };
  }

  private mapPayout(p: any): PayoutDTO {
    return {
      id: p.id,
      userId: p.userId,
      amount: Number(p.amount),
      currency: p.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      payoutMethod: p.payoutMethod,
      destinationDetails: p.destinationDetails as any,
      status: p.status as PayoutStatus,
      failureReason: p.failureReason || null,
      transactionReference: p.transactionReference || null,
      idempotencyKey: p.idempotencyKey,
      requestedAt: p.requestedAt.toISOString(),
      processedAt: p.processedAt ? p.processedAt.toISOString() : null,
    };
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // --------------------------------------------------------------------------
  // Wallet Operations
  // --------------------------------------------------------------------------

  async getOrCreateWallet(userId: string): Promise<WalletDTO> {
    try {
      let wallet = await this.db.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        wallet = await this.db.wallet.create({
          data: {
            userId,
            availableBalance: new Prisma.Decimal(0.0),
            pendingBalance: new Prisma.Decimal(0.0),
            lifetimeEarnings: new Prisma.Decimal(0.0),
            currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
          },
        });
        // Also ensure user liability ledger account exists
        await this.getUserAccount(userId);
      }
      return this.mapWallet(wallet);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async getWalletByUserId(userId: string): Promise<WalletDTO | null> {
    try {
      const wallet = await this.db.wallet.findUnique({ where: { userId } });
      return wallet ? this.mapWallet(wallet) : null;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateWalletBalances(
    userId: string,
    availableDelta: number,
    pendingDelta: number,
    lifetimeDelta: number,
  ): Promise<WalletDTO> {
    try {
      const wallet = await this.getOrCreateWallet(userId);

      const newAvail = Money.fromNumber(wallet.availableBalance).add(
        Money.fromNumber(availableDelta),
      );
      const newPending = Money.fromNumber(wallet.pendingBalance).add(
        Money.fromNumber(pendingDelta),
      );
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
        throw new AppError(
          400,
          'Wallet pending balance cannot be negative',
          'INVALID_WALLET_STATE',
        );
      }
      if (newLifetime.isNegative()) {
        throw new AppError(
          400,
          'Wallet lifetime earnings cannot be negative',
          'INVALID_WALLET_STATE',
        );
      }

      const updated = await this.db.wallet.update({
        where: { userId },
        data: {
          availableBalance: new Prisma.Decimal(newAvail.toFixed(2)),
          pendingBalance: new Prisma.Decimal(newPending.toFixed(2)),
          lifetimeEarnings: new Prisma.Decimal(newLifetime.toFixed(2)),
        },
      });

      return this.mapWallet(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // --------------------------------------------------------------------------
  // Chart of Accounts & Double-Entry Journal
  // --------------------------------------------------------------------------

  async getOrCreateSystemAccount(
    code: string,
    name: string,
    type: AccountType,
  ): Promise<LedgerAccountDTO> {
    try {
      let account = await this.db.ledgerAccount.findUnique({ where: { accountCode: code } });
      if (!account) {
        account = await this.db.ledgerAccount.create({
          data: {
            accountCode: code,
            accountName: name,
            type,
            isSystem: true,
            currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
          },
        });
      }
      return this.mapAccount(account);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async getUserAccount(userId: string): Promise<LedgerAccountDTO> {
    try {
      const code = `USER-${userId}-WALLET`;
      let account = await this.db.ledgerAccount.findUnique({ where: { accountCode: code } });
      if (!account) {
        account = await this.db.ledgerAccount.create({
          data: {
            accountCode: code,
            accountName: `User Wallet Liability Account (${userId.slice(0, 8)})`,
            type: AccountType.LIABILITY,
            userId,
            isSystem: false,
            currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
          },
        });
      }
      return this.mapAccount(account);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async createJournalEntry(input: CreateJournalEntryInput): Promise<JournalEntryDTO> {
    try {
      // 1. Idempotency Check
      const existing = await this.findJournalEntryByIdempotencyKey(input.idempotencyKey);
      if (existing) return existing;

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

      for (const line of input.lines) {
        const money = Money.fromNumber(line.amount, currency);
        if (money.isZero() || money.isNegative()) {
          throw new AppError(
            400,
            `Ledger entry amount must be strictly positive (got: $${line.amount})`,
            'INVALID_LEDGER_AMOUNT',
          );
        }
        if (line.direction === LedgerDirection.DEBIT) {
          totalDebit = totalDebit.add(money);
        } else {
          totalCredit = totalCredit.add(money);
        }
      }

      if (!totalDebit.equals(totalCredit)) {
        throw new AppError(
          400,
          `Unbalanced journal entry: Total Debits ($${totalDebit.toFixed(2)}) do not match Total Credits ($${totalCredit.toFixed(2)})`,
          'UNBALANCED_JOURNAL_ENTRY',
        );
      }

      // 2. Execute Atomic Prisma Transaction
      return await this.db.$transaction(async (tx) => {
        // Resolve accounts inside transaction
        const accountMap = new Map<string, string>();
        for (const line of input.lines) {
          if (!accountMap.has(line.accountCode)) {
            const acc = await tx.ledgerAccount.findUnique({
              where: { accountCode: line.accountCode },
            });
            if (!acc) {
              throw new AppError(
                400,
                `Ledger account "${line.accountCode}" not found`,
                'ACCOUNT_NOT_FOUND',
              );
            }
            if (currency !== FINANCIAL_CONFIG.DEFAULT_CURRENCY) {
              throw new AppError(
                400,
                `Unsupported currency: ${currency}. Single-currency baseline is ${FINANCIAL_CONFIG.DEFAULT_CURRENCY}.`,
                'CURRENCY_MISMATCH',
              );
            }
            accountMap.set(line.accountCode, acc.id);
          }
        }

        const journal = await tx.journalEntry.create({
          data: {
            eventType:
              input.eventType as unknown as import('@prisma/client').$Enums.JournalEventType,
            relatedTaskId: input.relatedTaskId,
            idempotencyKey: input.idempotencyKey,
            description: input.description,
            currency,
            lines: {
              create: input.lines.map((l) => ({
                accountId: accountMap.get(l.accountCode)!,
                direction:
                  l.direction as unknown as import('@prisma/client').$Enums.LedgerDirection,
                amount: new Prisma.Decimal(Money.fromNumber(l.amount, currency).toFixed(2)),
                currency,
              })),
            },
          },
          include: {
            lines: {
              include: {
                account: true,
              },
            },
          },
        });

        return this.mapJournalEntry(journal);
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findJournalEntryByIdempotencyKey(key: string): Promise<JournalEntryDTO | null> {
    try {
      const journal = await this.db.journalEntry.findUnique({
        where: { idempotencyKey: key },
        include: {
          lines: {
            include: {
              account: true,
            },
          },
        },
      });
      return journal ? this.mapJournalEntry(journal) : null;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async listJournalEntries(limit = 100): Promise<JournalEntryDTO[]> {
    try {
      const journals = await this.db.journalEntry.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          lines: {
            include: {
              account: true,
            },
          },
        },
      });
      return journals.map((j) => this.mapJournalEntry(j));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async listUserTransactionHistory(userId: string): Promise<TransactionHistoryItemDTO[]> {
    try {
      const userAccountCode = `USER-${userId}-WALLET`;
      const account = await this.db.ledgerAccount.findUnique({
        where: { accountCode: userAccountCode },
      });
      if (!account) return [];

      const entries = await this.db.ledgerEntry.findMany({
        where: { accountId: account.id },
        orderBy: { createdAt: 'desc' },
        include: {
          journalEntry: true,
        },
      });

      return entries.map((entry) => ({
        id: entry.id,
        journalEntryId: entry.journalEntryId,
        entryNumber: entry.journalEntry.entryNumber.toString(),
        eventType: entry.journalEntry.eventType as unknown as JournalEventType,
        description: entry.journalEntry.description,
        direction: entry.direction as LedgerDirection,
        amount: Number(entry.amount),
        currency:
          entry.currency || entry.journalEntry.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
        relatedTaskId: entry.journalEntry.relatedTaskId,
        createdAt: entry.createdAt.toISOString(),
      }));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // --------------------------------------------------------------------------
  // Escrow Holdings
  // --------------------------------------------------------------------------

  async createEscrowHolding(data: CreateEscrowHoldingData): Promise<EscrowHoldingDTO> {
    try {
      const existing = await this.findEscrowHoldingByTaskId(data.taskId);
      if (existing) return existing;

      const currency = (data.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      const created = await this.db.escrowHolding.create({
        data: {
          taskId: data.taskId,
          providerId: data.providerId,
          seekerId: data.seekerId,
          grossAmount: new Prisma.Decimal(Money.fromNumber(data.grossAmount).toFixed(2)),
          platformFee: new Prisma.Decimal(Money.fromNumber(data.platformFee).toFixed(2)),
          netAmount: new Prisma.Decimal(Money.fromNumber(data.netAmount).toFixed(2)),
          currency,
          status: data.status || EscrowStatus.RESERVED,
        },
        include: {
          task: true,
          seeker: {
            include: { profile: true },
          },
        },
      });
      return this.mapEscrow(created);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findEscrowHoldingByTaskId(taskId: string): Promise<EscrowHoldingDTO | null> {
    try {
      const holding = await this.db.escrowHolding.findUnique({
        where: { taskId },
        include: {
          task: true,
          seeker: {
            include: { profile: true },
          },
        },
      });
      return holding ? this.mapEscrow(holding) : null;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateEscrowHoldingStatus(
    id: string,
    status: EscrowStatus,
    releasedAt?: Date,
  ): Promise<EscrowHoldingDTO> {
    try {
      const updated = await this.db.escrowHolding.update({
        where: { id },
        data: {
          status,
          releasedAt: releasedAt || (status === EscrowStatus.RELEASED ? new Date() : undefined),
        },
        include: {
          task: true,
          seeker: {
            include: { profile: true },
          },
        },
      });
      return this.mapEscrow(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async listEscrowHoldingsByProvider(providerId: string): Promise<EscrowHoldingDTO[]> {
    try {
      const holdings = await this.db.escrowHolding.findMany({
        where: { providerId },
        orderBy: { reservedAt: 'desc' },
        include: {
          task: true,
          seeker: {
            include: { profile: true },
          },
        },
      });
      return holdings.map((h) => this.mapEscrow(h));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // --------------------------------------------------------------------------
  // Payouts
  // --------------------------------------------------------------------------

  async createPayout(data: CreatePayoutData): Promise<PayoutDTO> {
    try {
      const existing = await this.findPayoutByIdempotencyKey(data.idempotencyKey);
      if (existing) return existing;

      const currency = (data.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
      const payout = await this.db.payout.create({
        data: {
          userId: data.userId,
          amount: new Prisma.Decimal(Money.fromNumber(data.amount).toFixed(2)),
          currency,
          payoutMethod: data.payoutMethod,
          destinationDetails: data.destinationDetails as unknown as Prisma.InputJsonValue,
          idempotencyKey: data.idempotencyKey,
          status: PayoutStatus.REQUESTED,
        },
      });
      return this.mapPayout(payout);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findPayoutById(id: string): Promise<PayoutDTO | null> {
    try {
      const payout = await this.db.payout.findUnique({ where: { id } });
      return payout ? this.mapPayout(payout) : null;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findPayoutByIdempotencyKey(key: string): Promise<PayoutDTO | null> {
    try {
      const payout = await this.db.payout.findUnique({ where: { idempotencyKey: key } });
      return payout ? this.mapPayout(payout) : null;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updatePayoutStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutDTO> {
    try {
      const updated = await this.db.payout.update({
        where: { id },
        data: {
          status,
          failureReason: failureReason || undefined,
          processedAt:
            status === PayoutStatus.COMPLETED || status === PayoutStatus.FAILED
              ? new Date()
              : undefined,
        },
      });
      return this.mapPayout(updated);
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async listPayoutsByUser(userId: string): Promise<PayoutDTO[]> {
    try {
      const payouts = await this.db.payout.findMany({
        where: { userId },
        orderBy: { requestedAt: 'desc' },
      });
      return payouts.map((p) => this.mapPayout(p));
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // --------------------------------------------------------------------------
  // Payment Webhook Events
  // --------------------------------------------------------------------------

  async createPaymentWebhookEvent(data: CreateWebhookEventData): Promise<PaymentWebhookEventDTO> {
    try {
      const existing = await this.findPaymentWebhookEvent(data.provider, data.eventId);
      if (existing) return existing;

      const event = await this.db.paymentWebhookEvent.create({
        data: {
          provider: data.provider,
          eventId: data.eventId,
          eventType: data.eventType,
          payload: data.payload as Prisma.InputJsonValue,
          isSignatureVerified: data.isSignatureVerified ?? false,
          processedStatus: WebhookProcessingStatus.PENDING,
        },
      });

      return {
        id: event.id,
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        isSignatureVerified: event.isSignatureVerified,
        processedStatus: event.processedStatus as WebhookProcessingStatus,
        errorMessage: event.errorMessage,
        createdAt: event.createdAt.toISOString(),
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findPaymentWebhookEvent(
    provider: string,
    eventId: string,
  ): Promise<PaymentWebhookEventDTO | null> {
    try {
      const event = await this.db.paymentWebhookEvent.findUnique({
        where: { eventId },
      });
      if (!event || event.provider !== provider) return null;
      return {
        id: event.id,
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        isSignatureVerified: event.isSignatureVerified,
        processedStatus: event.processedStatus as WebhookProcessingStatus,
        errorMessage: event.errorMessage,
        createdAt: event.createdAt.toISOString(),
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updatePaymentWebhookEvent(
    id: string,
    status: WebhookProcessingStatus,
    errorMessage?: string,
  ): Promise<PaymentWebhookEventDTO> {
    try {
      const event = await this.db.paymentWebhookEvent.update({
        where: { id },
        data: {
          processedStatus: status,
          errorMessage: errorMessage || undefined,
        },
      });

      return {
        id: event.id,
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        isSignatureVerified: event.isSignatureVerified,
        processedStatus: event.processedStatus as WebhookProcessingStatus,
        errorMessage: event.errorMessage,
        createdAt: event.createdAt.toISOString(),
      };
    } catch (err) {
      this.handleDbError(err);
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
    try {
      const wallet = await this.getOrCreateWallet(userId);
      const userAccountCode = `USER-${userId}-WALLET`;
      const account = await this.db.ledgerAccount.findUnique({
        where: { accountCode: userAccountCode },
      });

      if (!account) {
        return {
          recordedAvailable: wallet.availableBalance,
          calculatedAvailable: 0,
          difference: wallet.availableBalance,
        };
      }

      if (wallet.currency.toUpperCase() !== account.currency.toUpperCase()) {
        throw new AppError(
          400,
          `Wallet currency (${wallet.currency}) does not match ledger account currency (${account.currency})`,
          'CURRENCY_MISMATCH',
        );
      }

      const entries = await this.db.ledgerEntry.findMany({
        where: { accountId: account.id },
      });

      let netLiability = Money.zero(account.currency);
      for (const entry of entries) {
        if (entry.currency && entry.currency.toUpperCase() !== account.currency.toUpperCase()) {
          throw new AppError(
            400,
            `Ledger entry currency (${entry.currency}) does not match account currency (${account.currency})`,
            'CURRENCY_MISMATCH',
          );
        }
        const amt = Money.fromNumber(Number(entry.amount), account.currency);
        if (entry.direction === LedgerDirection.CREDIT) {
          netLiability = netLiability.add(amt);
        } else {
          netLiability = netLiability.subtract(amt);
        }
      }

      const recorded = Money.fromNumber(wallet.availableBalance, wallet.currency);
      const diff = recorded.subtract(netLiability);

      return {
        recordedAvailable: recorded.toNumber(),
        calculatedAvailable: netLiability.toNumber(),
        difference: diff.toNumber(),
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async verifyLedgerIntegrity(): Promise<FinancialReconciliationReportDTO> {
    try {
      const allEntries = await this.db.ledgerEntry.findMany();
      let totalDebits = Money.zero();
      let totalCredits = Money.zero();

      for (const entry of allEntries) {
        const amt = Money.fromNumber(Number(entry.amount));
        if (entry.direction === LedgerDirection.DEBIT) {
          totalDebits = totalDebits.add(amt);
        } else {
          totalCredits = totalCredits.add(amt);
        }
      }

      const imbalance = totalDebits.subtract(totalCredits);
      const isGloballyBalanced = imbalance.isZero();

      const totalJournals = await this.db.journalEntry.count();
      const allWallets = await this.db.wallet.findMany();

      let negativeWallets = 0;
      const discrepancies: Array<{
        userId: string;
        recordedBalance: number;
        ledgerCalculatedBalance: number;
        difference: number;
      }> = [];

      for (const w of allWallets) {
        if (Number(w.availableBalance) < 0 || Number(w.pendingBalance) < 0) {
          negativeWallets++;
        }
        const recon = await this.reconcileWalletBalances(w.userId);
        if (Math.abs(recon.difference) > 0.001) {
          discrepancies.push({
            userId: w.userId,
            recordedBalance: recon.recordedAvailable,
            ledgerCalculatedBalance: recon.calculatedAvailable,
            difference: recon.difference,
          });
        }
      }

      const allEscrows = await this.db.escrowHolding.findMany();
      let activeReserved = Money.zero();
      let totalReleased = Money.zero();

      for (const esc of allEscrows) {
        const gross = Money.fromNumber(Number(esc.grossAmount));
        if (esc.status === EscrowStatus.RESERVED) {
          activeReserved = activeReserved.add(gross);
        } else if (esc.status === EscrowStatus.RELEASED) {
          totalReleased = totalReleased.add(gross);
        }
      }

      return {
        asOf: new Date().toISOString(),
        totalJournalsAudited: totalJournals,
        isGloballyBalanced,
        totalDebits: totalDebits.toNumber(),
        totalCredits: totalCredits.toNumber(),
        imbalanceAmount: Math.abs(imbalance.toNumber()),
        walletAudit: {
          totalWalletsAudited: allWallets.length,
          walletsWithNegativeBalance: negativeWallets,
          discrepancies,
        },
        escrowAudit: {
          totalHoldings: allEscrows.length,
          activeReservedAmount: activeReserved.toNumber(),
          totalReleasedAmount: totalReleased.toNumber(),
        },
      };
    } catch (err) {
      this.handleDbError(err);
    }
  }

  // --------------------------------------------------------------------------
  // Atomic Operations
  // --------------------------------------------------------------------------

  private async getOrCreateSystemAccountInTx(
    tx: Prisma.TransactionClient,
    code: string,
    name: string,
    type: AccountType,
  ) {
    let account = await tx.ledgerAccount.findUnique({ where: { accountCode: code } });
    if (!account) {
      account = await tx.ledgerAccount.create({
        data: {
          accountCode: code,
          accountName: name,
          type: type as unknown as import('@prisma/client').$Enums.AccountType,
          isSystem: true,
          currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
        },
      });
    }
    return account;
  }

  private async getUserAccountInTx(tx: Prisma.TransactionClient, userId: string) {
    const code = `USER-${userId}-WALLET`;
    let account = await tx.ledgerAccount.findUnique({ where: { accountCode: code } });
    if (!account) {
      account = await tx.ledgerAccount.create({
        data: {
          accountCode: code,
          accountName: `User Wallet Liability Account (${userId.slice(0, 8)})`,
          type: AccountType.LIABILITY as unknown as import('@prisma/client').$Enums.AccountType,
          userId,
          isSystem: false,
          currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
        },
      });
    }
    return account;
  }

  private async getOrCreateWalletInTx(tx: Prisma.TransactionClient, userId: string) {
    let wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      wallet = await tx.wallet.create({
        data: {
          userId,
          availableBalance: new Prisma.Decimal('0.00'),
          pendingBalance: new Prisma.Decimal('0.00'),
          lifetimeEarnings: new Prisma.Decimal('0.00'),
          currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
        },
      });
    }
    return wallet;
  }

  private async createJournalEntryInTx(
    tx: Prisma.TransactionClient,
    input: CreateJournalEntryInput,
  ): Promise<JournalEntryDTO> {
    const currency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
    const existing = await tx.journalEntry.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { lines: { include: { account: true } } },
    });
    if (existing) {
      return this.mapJournalEntry(existing);
    }

    const accountMap = new Map<string, string>();
    for (const line of input.lines) {
      if (!accountMap.has(line.accountCode)) {
        const acc = await tx.ledgerAccount.findUnique({
          where: { accountCode: line.accountCode },
        });
        if (!acc) {
          throw new AppError(
            400,
            `Ledger account "${line.accountCode}" not found`,
            'ACCOUNT_NOT_FOUND',
          );
        }
        accountMap.set(line.accountCode, acc.id);
      }
    }

    const journal = await tx.journalEntry.create({
      data: {
        eventType: input.eventType as unknown as import('@prisma/client').$Enums.JournalEventType,
        relatedTaskId: input.relatedTaskId,
        idempotencyKey: input.idempotencyKey,
        description: input.description,
        currency,
        lines: {
          create: input.lines.map((l) => ({
            accountId: accountMap.get(l.accountCode)!,
            direction: l.direction as unknown as import('@prisma/client').$Enums.LedgerDirection,
            amount: new Prisma.Decimal(Money.fromNumber(l.amount, currency).toFixed(2)),
            currency,
          })),
        },
      },
      include: {
        lines: {
          include: {
            account: true,
          },
        },
      },
    });

    return this.mapJournalEntry(journal);
  }

  async atomicReserveEscrow(input: AtomicReserveEscrowInput): Promise<EscrowHoldingDTO> {
    try {
      return await this.db.$transaction(async (tx) => {
        const currency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
        if (currency !== FINANCIAL_CONFIG.DEFAULT_CURRENCY) {
          throw new AppError(
            400,
            `Unsupported currency: ${currency}. Single-currency baseline is ${FINANCIAL_CONFIG.DEFAULT_CURRENCY}.`,
            'CURRENCY_MISMATCH',
          );
        }

        const existingHolding = await tx.escrowHolding.findUnique({
          where: { taskId: input.taskId },
          include: { task: true, seeker: { include: { profile: true } } },
        });

        if (existingHolding && existingHolding.status === EscrowStatus.RESERVED) {
          return this.mapEscrow(existingHolding);
        }

        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.type,
        );
        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
        );

        let holding;
        if (existingHolding) {
          holding = await tx.escrowHolding.update({
            where: { id: existingHolding.id },
            data: {
              providerId: input.providerId,
              seekerId: input.seekerId,
              grossAmount: new Prisma.Decimal(Money.fromNumber(input.grossAmount).toFixed(2)),
              platformFee: new Prisma.Decimal(Money.fromNumber(input.platformFee).toFixed(2)),
              netAmount: new Prisma.Decimal(Money.fromNumber(input.netAmount).toFixed(2)),
              currency,
              status: EscrowStatus.RESERVED,
            },
            include: { task: true, seeker: { include: { profile: true } } },
          });
        } else {
          holding = await tx.escrowHolding.create({
            data: {
              taskId: input.taskId,
              providerId: input.providerId,
              seekerId: input.seekerId,
              grossAmount: new Prisma.Decimal(Money.fromNumber(input.grossAmount).toFixed(2)),
              platformFee: new Prisma.Decimal(Money.fromNumber(input.platformFee).toFixed(2)),
              netAmount: new Prisma.Decimal(Money.fromNumber(input.netAmount).toFixed(2)),
              currency,
              status: EscrowStatus.RESERVED,
            },
            include: { task: true, seeker: { include: { profile: true } } },
          });
        }

        await this.createJournalEntryInTx(tx, {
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

        return this.mapEscrow(holding);
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async atomicReleaseEscrow(
    input: AtomicReleaseEscrowInput,
  ): Promise<{ escrow: EscrowHoldingDTO; journal: JournalEntryDTO }> {
    try {
      return await this.db.$transaction(async (tx) => {
        const holding = await tx.escrowHolding.findUnique({
          where: { id: input.holdingId },
          include: { task: true, seeker: { include: { profile: true } } },
        });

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

        const wallet = await this.getOrCreateWalletInTx(tx, input.seekerId);
        if (wallet.currency.toUpperCase() !== releaseCurrency) {
          throw new AppError(
            400,
            `Currency mismatch: worker wallet is in ${wallet.currency}, released escrow in ${releaseCurrency}`,
            'CURRENCY_MISMATCH',
          );
        }

        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
        );
        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.type,
        );
        const workerAccount = await this.getUserAccountInTx(tx, input.seekerId);

        const journal = await this.createJournalEntryInTx(tx, {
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

        const newAvail = Money.fromNumber(Number(wallet.availableBalance)).add(
          Money.fromNumber(input.netAmount),
        );
        const newLifetime = Money.fromNumber(Number(wallet.lifetimeEarnings)).add(
          Money.fromNumber(input.netAmount),
        );

        await tx.wallet.update({
          where: { userId: input.seekerId },
          data: {
            availableBalance: new Prisma.Decimal(newAvail.toFixed(2)),
            lifetimeEarnings: new Prisma.Decimal(newLifetime.toFixed(2)),
          },
        });

        const updatedHolding = await tx.escrowHolding.update({
          where: { id: holding.id },
          data: {
            status: EscrowStatus.RELEASED,
            releasedAt: new Date(),
          },
          include: { task: true, seeker: { include: { profile: true } } },
        });

        return {
          escrow: this.mapEscrow(updatedHolding),
          journal,
        };
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async atomicRefundEscrow(
    input: AtomicRefundEscrowInput,
  ): Promise<{ escrow: EscrowHoldingDTO; journal: JournalEntryDTO }> {
    try {
      return await this.db.$transaction(async (tx) => {
        const holding = await tx.escrowHolding.findUnique({
          where: { id: input.holdingId },
          include: { task: true, seeker: { include: { profile: true } } },
        });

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

        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
        );
        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.type,
        );

        const journal = await this.createJournalEntryInTx(tx, {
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

        const updatedHolding = await tx.escrowHolding.update({
          where: { id: holding.id },
          data: {
            status: EscrowStatus.REFUNDED,
          },
          include: { task: true, seeker: { include: { profile: true } } },
        });

        return {
          escrow: this.mapEscrow(updatedHolding),
          journal,
        };
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async atomicRequestPayout(input: AtomicPayoutInput): Promise<PayoutDTO> {
    try {
      return await this.db.$transaction(async (tx) => {
        if (input.idempotencyKey) {
          const existing = await tx.payout.findUnique({
            where: { idempotencyKey: input.idempotencyKey },
          });
          if (existing) {
            if (existing.userId !== input.userId) {
              throw new AppError(
                409,
                'Idempotency key belongs to another user or transaction',
                'IDEMPOTENCY_CONFLICT',
              );
            }
            return this.mapPayout(existing);
          }
        }

        const payoutCurrency = (input.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
        const wallet = await this.getOrCreateWalletInTx(tx, input.userId);
        if (wallet.currency.toUpperCase() !== payoutCurrency) {
          throw new AppError(
            400,
            `Currency mismatch: wallet is in ${wallet.currency}, requested payout in ${payoutCurrency}`,
            'CURRENCY_MISMATCH',
          );
        }
        const available = Money.fromNumber(Number(wallet.availableBalance), payoutCurrency);
        const amount = Money.fromNumber(input.amount, payoutCurrency);

        if (available.isLessThan(amount)) {
          throw new AppError(
            400,
            `Insufficient available balance ($${available.toFixed(2)}) for payout of $${amount.toFixed(2)}`,
            'INSUFFICIENT_FUNDS',
          );
        }

        const newAvail = available.subtract(amount);
        await tx.wallet.update({
          where: { userId: input.userId },
          data: {
            availableBalance: new Prisma.Decimal(newAvail.toFixed(2)),
          },
        });

        const workerAccount = await this.getUserAccountInTx(tx, input.userId);
        await this.getOrCreateSystemAccountInTx(
          tx,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.code,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.name,
          FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.type,
        );

        await this.createJournalEntryInTx(tx, {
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

        const payout = await tx.payout.create({
          data: {
            userId: input.userId,
            amount: new Prisma.Decimal(amount.toFixed(2)),
            currency: payoutCurrency,
            payoutMethod: input.payoutMethod,
            destinationDetails: input.destinationDetails as unknown as Prisma.InputJsonValue,
            idempotencyKey: input.idempotencyKey,
            status: PayoutStatus.REQUESTED,
          },
        });

        return this.mapPayout(payout);
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }
}
