import {
  Money,
  SeekerEarningsOverviewDTO,
  ProviderEscrowOverviewDTO,
  TransactionHistoryItemDTO,
  EscrowHoldingDTO,
  PayoutDTO,
  RequestPayoutDTO,
  PaymentIntentDTO,
  FinancialReconciliationReportDTO,
  EscrowStatus,
  PayoutStatus,
  JournalEventType,
  LedgerDirection,
  WebhookProcessingStatus,
  TaskStatus,
} from '@campusconnect/shared';
import { IFinancialRepository } from '../../repositories/contracts/IFinancialRepository';
import { IMarketplaceRepository } from '../../repositories/contracts/IMarketplaceRepository';
import { resolveFinancialRepository, resolveMarketplaceRepository } from '../../repositories';
import { IPaymentProvider, IPayoutProvider } from '../payment/IPaymentProvider';
import { defaultMockPaymentProvider } from '../payment/MockPaymentProvider';
import { FINANCIAL_CONFIG } from '../../config/financial';
import {
  IFinancialService,
  ReleaseEscrowResult,
  RefundEscrowResult,
} from '../contracts/IFinancialService';
import { BadRequestError, NotFoundError, ConflictError, UnauthorizedError } from '../../errors';
import { logger } from '../../utils/logger';

export class FinancialService implements IFinancialService {
  constructor(
    private readonly financialRepo: IFinancialRepository = resolveFinancialRepository(),
    private readonly marketplaceRepo: IMarketplaceRepository = resolveMarketplaceRepository(),
    private readonly paymentProvider: IPaymentProvider &
      IPayoutProvider = defaultMockPaymentProvider,
  ) {}

  async getSeekerEarnings(seekerId: string): Promise<SeekerEarningsOverviewDTO> {
    const wallet = await this.financialRepo.getOrCreateWallet(seekerId);
    const transactions = await this.financialRepo.listUserTransactionHistory(seekerId);
    const payouts = await this.financialRepo.listPayoutsByUser(seekerId);

    // Calculate pending earnings from active assignments if possible
    let pendingInEscrow = wallet.pendingBalance;
    try {
      const assignments = await this.marketplaceRepo.findAssignmentsBySeeker(seekerId);
      let calculatedPending = Money.zero();
      for (const assignment of assignments) {
        if (
          assignment.status === 'ACTIVE' ||
          assignment.status === 'SUBMITTED' ||
          assignment.status === 'REVISING'
        ) {
          if (assignment.task && assignment.task.budget) {
            const taskBudgetMoney = Money.fromNumber(assignment.task.budget);
            const fee = taskBudgetMoney.percentage(FINANCIAL_CONFIG.PLATFORM_FEE_RATE * 100);
            const netWorker = taskBudgetMoney.subtract(fee);
            calculatedPending = calculatedPending.add(netWorker);
          }
        }
      }
      if (calculatedPending.isPositive()) {
        pendingInEscrow = calculatedPending.toNumber();
      }
    } catch (err) {
      logger.warn('[FINANCE] Could not retrieve active assignments for pending calculation', {
        err,
      });
    }

    return {
      wallet,
      availableToWithdraw: wallet.availableBalance,
      pendingInEscrow,
      lifetimeEarnings: wallet.lifetimeEarnings,
      currency: wallet.currency,
      recentTransactions: transactions.slice(0, 20),
      recentPayouts: payouts.slice(0, 10),
      gatewayIntegrationStatus: 'PREPARATION_MODE',
    };
  }

  async getProviderEscrow(providerId: string): Promise<ProviderEscrowOverviewDTO> {
    const holdings = await this.financialRepo.listEscrowHoldingsByProvider(providerId);

    let totalReservedMoney = Money.zero();
    let settledLiabilitiesMoney = Money.zero();
    let activeContractsCount = 0;

    for (const h of holdings) {
      const grossMoney = Money.fromNumber(h.grossAmount);
      if (h.status === EscrowStatus.RESERVED) {
        totalReservedMoney = totalReservedMoney.add(grossMoney);
        activeContractsCount++;
      } else if (h.status === EscrowStatus.RELEASED) {
        settledLiabilitiesMoney = settledLiabilitiesMoney.add(grossMoney);
      }
    }

    return {
      totalReservedFunds: totalReservedMoney.toNumber(),
      activeContractsCount,
      settledLiabilities: settledLiabilitiesMoney.toNumber(),
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      holdings,
      gatewayIntegrationStatus: 'PREPARATION_MODE',
    };
  }

  async getUserTransactions(userId: string): Promise<TransactionHistoryItemDTO[]> {
    return this.financialRepo.listUserTransactionHistory(userId);
  }

  async reserveEscrowFunds(params: {
    taskId: string;
    providerId: string;
    amount: number;
    currency?: string;
  }): Promise<EscrowHoldingDTO> {
    const grossMoney = Money.fromNumber(params.amount);
    if (!grossMoney.isPositive()) {
      throw new BadRequestError('Escrow reservation amount must be positive', 'INVALID_AMOUNT');
    }

    // Check if an active holding already exists for this task
    const existingHolding = await this.financialRepo.findEscrowHoldingByTaskId(params.taskId);
    if (existingHolding && existingHolding.status === EscrowStatus.RESERVED) {
      return existingHolding;
    }

    const feeMoney = grossMoney.percentage(FINANCIAL_CONFIG.PLATFORM_FEE_RATE * 100);
    const netMoney = grossMoney.subtract(feeMoney);

    // Ensure system accounts exist
    await this.financialRepo.getOrCreateSystemAccount(
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.name,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.type,
    );
    await this.financialRepo.getOrCreateSystemAccount(
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
    );

    // Create escrow holding record
    const holding = await this.financialRepo.createEscrowHolding({
      taskId: params.taskId,
      providerId: params.providerId,
      grossAmount: grossMoney.toNumber(),
      platformFee: feeMoney.toNumber(),
      netAmount: netMoney.toNumber(),
      status: EscrowStatus.RESERVED,
    });

    // Balanced double-entry journal entry:
    // Debit 1020-ESCROW-CUSTODY (Asset)
    // Credit 2020-PROVIDER-ESCROW-PAYABLE (Liability)
    const idempotencyKey = `escrow-reserve-${params.taskId}-${Date.now()}`;
    await this.financialRepo.createJournalEntry({
      eventType: JournalEventType.BALANCE_RESERVATION,
      relatedTaskId: params.taskId,
      idempotencyKey,
      description: `Reserved escrow holding for task ${params.taskId}`,
      currency: params.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      lines: [
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
          direction: LedgerDirection.DEBIT,
          amount: grossMoney.toNumber(),
        },
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          direction: LedgerDirection.CREDIT,
          amount: grossMoney.toNumber(),
        },
      ],
    });

    return holding;
  }

  async releaseEscrowFunds(params: {
    taskId: string;
    seekerId: string;
    grossAmount?: number;
  }): Promise<ReleaseEscrowResult> {
    let holding = await this.financialRepo.findEscrowHoldingByTaskId(params.taskId);

    if (!holding) {
      const task = await this.marketplaceRepo.findTaskById(params.taskId);
      if (!task) {
        throw new NotFoundError('Task not found for escrow release', 'TASK_NOT_FOUND');
      }
      const budget = params.grossAmount || task.budget;
      holding = await this.reserveEscrowFunds({
        taskId: params.taskId,
        providerId: task.providerId,
        amount: budget,
      });
    }

    if (holding.status === EscrowStatus.RELEASED) {
      throw new ConflictError(
        'Escrow funds for this task have already been released',
        'ESCROW_ALREADY_RELEASED',
      );
    }

    const grossMoney = Money.fromNumber(params.grossAmount || holding.grossAmount);
    const feeMoney = grossMoney.percentage(FINANCIAL_CONFIG.PLATFORM_FEE_RATE * 100);
    const netWorkerMoney = grossMoney.subtract(feeMoney);

    // Verify exact equality: gross = net + fee
    if (!grossMoney.equals(netWorkerMoney.add(feeMoney))) {
      throw new Error('[FINANCE_ERROR] Fee and net worker breakdown does not equal gross amount');
    }

    // Ensure chart of accounts and worker wallet exist
    const workerAccount = await this.financialRepo.getUserAccount(params.seekerId);
    await this.financialRepo.getOrCreateSystemAccount(
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.code,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.name,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.type,
    );
    await this.financialRepo.getOrCreateSystemAccount(
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.name,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.type,
    );

    // Record balanced double-entry journal:
    // Debit: 2020-PROVIDER-ESCROW-PAYABLE (Gross)
    // Credit: USER-{seekerId}-WALLET (Net)
    // Credit: 4010-PLATFORM-FEE-REVENUE (Fee)
    const idempotencyKey = `escrow-release-${params.taskId}-${Date.now()}`;
    const journal = await this.financialRepo.createJournalEntry({
      eventType: JournalEventType.PAYMENT_RELEASE,
      relatedTaskId: params.taskId,
      idempotencyKey,
      description: `Escrow release for task ${params.taskId}: Gross $${grossMoney.toFixed(2)} -> Net Worker $${netWorkerMoney.toFixed(2)}, Platform Fee $${feeMoney.toFixed(2)}`,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      lines: [
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          direction: LedgerDirection.DEBIT,
          amount: grossMoney.toNumber(),
        },
        {
          accountCode: workerAccount.accountCode,
          direction: LedgerDirection.CREDIT,
          amount: netWorkerMoney.toNumber(),
        },
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PLATFORM_FEE_REVENUE.code,
          direction: LedgerDirection.CREDIT,
          amount: feeMoney.toNumber(),
        },
      ],
    });

    // Credit worker's wallet
    await this.financialRepo.updateWalletBalances(
      params.seekerId,
      netWorkerMoney.toNumber(),
      0,
      netWorkerMoney.toNumber(),
    );

    // Update escrow holding status
    const updatedHolding = await this.financialRepo.updateEscrowHoldingStatus(
      holding.id,
      EscrowStatus.RELEASED,
      new Date(),
    );

    // Transition task to COMPLETED if not already completed
    try {
      const currentTask = await this.marketplaceRepo.findTaskById(params.taskId);
      if (currentTask && currentTask.status !== TaskStatus.COMPLETED) {
        await this.marketplaceRepo.updateTaskStatus(params.taskId, TaskStatus.COMPLETED);
      }
    } catch (err) {
      logger.warn('[FINANCE] Could not transition task to COMPLETED after escrow release', { err });
    }

    return {
      escrow: updatedHolding,
      journalEntryId: journal.id,
      grossAmount: grossMoney.toNumber(),
      netWorkerAmount: netWorkerMoney.toNumber(),
      platformFeeAmount: feeMoney.toNumber(),
    };
  }

  async refundEscrowFunds(params: {
    taskId: string;
    providerId: string;
    reason: string;
  }): Promise<RefundEscrowResult> {
    const holding = await this.financialRepo.findEscrowHoldingByTaskId(params.taskId);
    if (!holding) {
      throw new NotFoundError('Escrow holding not found for task', 'ESCROW_NOT_FOUND');
    }

    if (holding.status !== EscrowStatus.RESERVED) {
      throw new BadRequestError(
        `Escrow holding cannot be refunded from status ${holding.status}`,
        'INVALID_ESCROW_STATUS',
      );
    }

    const grossMoney = Money.fromNumber(holding.grossAmount);

    // Balanced reverse journal:
    // Debit 2020-PROVIDER-ESCROW-PAYABLE
    // Credit 1020-ESCROW-CUSTODY
    const idempotencyKey = `escrow-refund-${params.taskId}-${Date.now()}`;
    const journal = await this.financialRepo.createJournalEntry({
      eventType: JournalEventType.PAYMENT_REFUND,
      relatedTaskId: params.taskId,
      idempotencyKey,
      description: `Escrow refund for task ${params.taskId}: ${params.reason}`,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      lines: [
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PROVIDER_ESCROW_PAYABLE.code,
          direction: LedgerDirection.DEBIT,
          amount: grossMoney.toNumber(),
        },
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.ESCROW_CUSTODY.code,
          direction: LedgerDirection.CREDIT,
          amount: grossMoney.toNumber(),
        },
      ],
    });

    const updatedHolding = await this.financialRepo.updateEscrowHoldingStatus(
      holding.id,
      EscrowStatus.REFUNDED,
    );

    return {
      escrow: updatedHolding,
      journalEntryId: journal.id,
      refundedAmount: grossMoney.toNumber(),
    };
  }

  async requestPayout(seekerId: string, input: RequestPayoutDTO): Promise<PayoutDTO> {
    if (input.idempotencyKey) {
      const existing = await this.financialRepo.findPayoutByIdempotencyKey(input.idempotencyKey);
      if (existing) {
        return existing;
      }
    }

    const amountMoney = Money.fromNumber(input.amount);
    const minPayoutMoney = Money.fromNumber(FINANCIAL_CONFIG.MINIMUM_PAYOUT_AMOUNT);

    if (amountMoney.isLessThan(minPayoutMoney)) {
      throw new BadRequestError(
        `Requested payout ($${amountMoney.toFixed(2)}) is below the minimum threshold of $${minPayoutMoney.toFixed(2)}`,
        'BELOW_MINIMUM_PAYOUT',
      );
    }

    const wallet = await this.financialRepo.getOrCreateWallet(seekerId);
    const availableMoney = Money.fromNumber(wallet.availableBalance);
    if (availableMoney.isLessThan(amountMoney)) {
      throw new BadRequestError(
        `Insufficient available balance ($${availableMoney.toFixed(2)}) for payout of $${amountMoney.toFixed(2)}`,
        'INSUFFICIENT_FUNDS',
      );
    }

    // Deduct user wallet available balance
    await this.financialRepo.updateWalletBalances(seekerId, -amountMoney.toNumber(), 0, 0);

    // Ensure system account
    await this.financialRepo.getOrCreateSystemAccount(
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.code,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.name,
      FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.type,
    );
    const workerAccount = await this.financialRepo.getUserAccount(seekerId);

    const idempotencyKey = input.idempotencyKey || `payout-${seekerId}-${Date.now()}`;

    // Balanced double-entry journal:
    // Debit USER-{seekerId}-WALLET
    // Credit 2030-PAYOUT-CLEARING
    await this.financialRepo.createJournalEntry({
      eventType: JournalEventType.PAYOUT_DISBURSEMENT,
      idempotencyKey: `payout-disburse-${idempotencyKey}`,
      description: `Disbursement payout of $${amountMoney.toFixed(2)} via ${input.payoutMethod}`,
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      lines: [
        {
          accountCode: workerAccount.accountCode,
          direction: LedgerDirection.DEBIT,
          amount: amountMoney.toNumber(),
        },
        {
          accountCode: FINANCIAL_CONFIG.SYSTEM_ACCOUNTS.PAYOUT_CLEARING.code,
          direction: LedgerDirection.CREDIT,
          amount: amountMoney.toNumber(),
        },
      ],
    });

    const payout = await this.financialRepo.createPayout({
      userId: seekerId,
      amount: amountMoney.toNumber(),
      payoutMethod: input.payoutMethod,
      destinationDetails: input.destinationDetails,
      idempotencyKey,
    });

    // In preparation mode: simulate gateway dispatch
    try {
      await this.paymentProvider.createPayout({
        userId: seekerId,
        amount: payout.amount,
        currency: payout.currency,
        payoutMethod: payout.payoutMethod,
        destinationDetails: payout.destinationDetails,
        idempotencyKey,
      });
      const updated = await this.financialRepo.updatePayoutStatus(
        payout.id,
        PayoutStatus.PROCESSING,
      );
      return updated;
    } catch (err) {
      logger.warn('[PAYOUT] Gateway simulated dispatch warning', { err });
    }

    return payout;
  }

  async listUserPayouts(seekerId: string): Promise<PayoutDTO[]> {
    return this.financialRepo.listPayoutsByUser(seekerId);
  }

  async createPaymentIntent(params: {
    amount: number;
    currency?: string;
    taskId: string;
    providerId: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentIntentDTO> {
    const grossMoney = Money.fromNumber(params.amount);
    if (!grossMoney.isPositive()) {
      throw new BadRequestError('Payment intent amount must be positive', 'INVALID_AMOUNT');
    }

    return this.paymentProvider.createPaymentIntent({
      amount: grossMoney.toNumber(),
      currency: params.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      taskId: params.taskId,
      providerId: params.providerId,
      metadata: params.metadata,
    });
  }

  async handlePaymentWebhook(
    _provider: string,
    rawPayload: string | Buffer,
    signature: string,
  ): Promise<{ eventId: string; status: WebhookProcessingStatus; message: string }> {
    const isValid = this.paymentProvider.verifyWebhookSignature(rawPayload, signature);
    if (!isValid) {
      logger.warn('[PAYMENT_WEBHOOK] Webhook signature verification failed');
      throw new UnauthorizedError('Invalid webhook signature', 'INVALID_WEBHOOK_SIGNATURE');
    }

    const event = this.paymentProvider.parseWebhookEvent(rawPayload);

    // Idempotency: check if already received
    const existing = await this.financialRepo.findPaymentWebhookEvent(
      event.provider,
      event.eventId,
    );

    if (existing) {
      return {
        eventId: existing.eventId,
        status: existing.processedStatus,
        message: 'Duplicate webhook event ignored (already recorded)',
      };
    }

    const recordedEvent = await this.financialRepo.createPaymentWebhookEvent({
      provider: event.provider,
      eventId: event.eventId,
      eventType: event.eventType,
      payload: rawPayload.toString('utf-8'),
      isSignatureVerified: true,
    });

    try {
      if (event.eventType === 'payment_intent.succeeded') {
        const payloadData = (
          typeof rawPayload === 'string'
            ? JSON.parse(rawPayload)
            : JSON.parse(rawPayload.toString('utf-8'))
        ) as Record<string, unknown>;
        const taskId =
          (payloadData.taskId as string) ||
          (payloadData.metadata as Record<string, string>)?.taskId;
        const amount = Number(payloadData.amount || 0);
        const providerId =
          (payloadData.providerId as string) || (payloadData.customerId as string) || 'system';

        if (taskId && amount > 0) {
          await this.reserveEscrowFunds({
            taskId,
            providerId,
            amount,
          });
        }
      }

      await this.financialRepo.updatePaymentWebhookEvent(
        recordedEvent.id,
        WebhookProcessingStatus.PROCESSED,
      );

      return {
        eventId: recordedEvent.eventId,
        status: WebhookProcessingStatus.PROCESSED,
        message: 'Webhook processed successfully',
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown processing error';
      await this.financialRepo.updatePaymentWebhookEvent(
        recordedEvent.id,
        WebhookProcessingStatus.FAILED,
        errorMsg,
      );
      return {
        eventId: recordedEvent.eventId,
        status: WebhookProcessingStatus.FAILED,
        message: `Webhook processing failed: ${errorMsg}`,
      };
    }
  }

  async getReconciliationReport(): Promise<FinancialReconciliationReportDTO> {
    return this.financialRepo.verifyLedgerIntegrity();
  }
}

export const defaultFinancialService = new FinancialService();
