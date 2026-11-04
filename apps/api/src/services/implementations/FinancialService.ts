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
  WebhookProcessingStatus,
  TaskStatus,
} from '@campusconnect/shared';
import { IFinancialRepository } from '../../repositories/contracts/IFinancialRepository';
import { IMarketplaceRepository } from '../../repositories/contracts/IMarketplaceRepository';
import { resolveFinancialRepository, resolveMarketplaceRepository } from '../../repositories';
import { IPaymentProvider, IPayoutProvider } from '../payment/IPaymentProvider';
import { resolvePaymentProvider } from '../payment';
import { FINANCIAL_CONFIG } from '../../config/financial';
import {
  IFinancialService,
  ReleaseEscrowResult,
  RefundEscrowResult,
} from '../contracts/IFinancialService';
import {
  BadRequestError,
  NotFoundError,
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  ServiceUnavailableError,
} from '../../errors';
import { logger } from '../../utils/logger';

export class FinancialService implements IFinancialService {
  constructor(
    private readonly financialRepo: IFinancialRepository = resolveFinancialRepository(),
    private readonly marketplaceRepo: IMarketplaceRepository = resolveMarketplaceRepository(),
    private readonly paymentProvider: IPaymentProvider & IPayoutProvider = resolvePaymentProvider(),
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

    const task = await this.marketplaceRepo.findTaskById(params.taskId);
    if (!task) {
      throw new NotFoundError('Task not found for escrow reservation', 'TASK_NOT_FOUND');
    }
    if (task.providerId !== params.providerId) {
      throw new ForbiddenError('Only the task owner may reserve escrow funds', 'FORBIDDEN');
    }

    const currency = (params.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY).toUpperCase();
    if (currency !== FINANCIAL_CONFIG.DEFAULT_CURRENCY) {
      throw new BadRequestError(`Unsupported currency: ${currency}`, 'CURRENCY_MISMATCH');
    }

    // Check if an active holding already exists for this task
    const existingHolding = await this.financialRepo.findEscrowHoldingByTaskId(params.taskId);
    if (existingHolding && existingHolding.status === EscrowStatus.RESERVED) {
      return existingHolding;
    }

    const feeMoney = grossMoney.percentage(FINANCIAL_CONFIG.PLATFORM_FEE_RATE * 100);
    const netMoney = grossMoney.subtract(feeMoney);

    return this.financialRepo.atomicReserveEscrow({
      taskId: params.taskId,
      providerId: params.providerId,
      grossAmount: grossMoney.toNumber(),
      platformFee: feeMoney.toNumber(),
      netAmount: netMoney.toNumber(),
      currency,
      idempotencyKey: `escrow-reserve-${params.taskId}-${grossMoney.toNumber()}`,
      description: `Reserved escrow holding for task ${params.taskId}`,
    });
  }

  async releaseEscrowFunds(params: {
    taskId: string;
    seekerId?: string;
    grossAmount?: number;
    callerId?: string;
    isAdmin?: boolean;
  }): Promise<ReleaseEscrowResult> {
    const task = await this.marketplaceRepo.findTaskById(params.taskId);
    if (!task) {
      throw new NotFoundError('Task not found for escrow release', 'TASK_NOT_FOUND');
    }

    if (params.callerId && !params.isAdmin && task.providerId !== params.callerId) {
      throw new ForbiddenError(
        'Only the task provider or an administrator can release escrow funds',
        'FORBIDDEN',
      );
    }

    // Verify assignment and derive seeker strictly from verified assignment
    const assignment = await this.marketplaceRepo.findAssignmentByTaskId(params.taskId);
    if (!assignment) {
      throw new BadRequestError(
        'Cannot release escrow: Task has no assigned worker',
        'ASSIGNMENT_NOT_FOUND',
      );
    }

    const verifiedSeekerId = assignment.seekerId;
    if (params.seekerId && params.seekerId !== verifiedSeekerId) {
      logger.warn(
        `[ESCROW_SECURITY] Provided seekerId ${params.seekerId} does not match assigned seekerId ${verifiedSeekerId}. Using verified assignment seeker.`,
      );
    }

    let holding = await this.financialRepo.findEscrowHoldingByTaskId(params.taskId);
    if (!holding) {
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

    if (holding.status !== EscrowStatus.RESERVED) {
      throw new BadRequestError(
        `Cannot release escrow holding in status ${holding.status}`,
        'INVALID_ESCROW_STATUS',
      );
    }

    const currency = holding.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY;
    const grossMoney = Money.fromNumber(params.grossAmount || holding.grossAmount, currency);
    const feeMoney = grossMoney.percentage(FINANCIAL_CONFIG.PLATFORM_FEE_RATE * 100);
    const netWorkerMoney = grossMoney.subtract(feeMoney);

    // Verify exact equality: gross = net + fee
    if (!grossMoney.equals(netWorkerMoney.add(feeMoney))) {
      throw new Error('[FINANCE_ERROR] Fee and net worker breakdown does not equal gross amount');
    }

    const idempotencyKey = `escrow-release-${params.taskId}-${holding.id}`;
    const { escrow: updatedHolding, journal } = await this.financialRepo.atomicReleaseEscrow({
      holdingId: holding.id,
      taskId: params.taskId,
      seekerId: verifiedSeekerId,
      grossAmount: grossMoney.toNumber(),
      netAmount: netWorkerMoney.toNumber(),
      platformFee: feeMoney.toNumber(),
      currency,
      idempotencyKey,
      description: `Escrow release for task ${params.taskId}: Gross $${grossMoney.toFixed(2)} -> Net Worker $${netWorkerMoney.toFixed(2)}, Platform Fee $${feeMoney.toFixed(2)}`,
    });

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
    isAdmin?: boolean;
  }): Promise<RefundEscrowResult> {
    const task = await this.marketplaceRepo.findTaskById(params.taskId);
    if (!task) {
      throw new NotFoundError('Task not found for escrow refund', 'TASK_NOT_FOUND');
    }

    if (!params.isAdmin && task.providerId !== params.providerId) {
      throw new ForbiddenError(
        'Only the task provider or an administrator can refund escrow funds',
        'FORBIDDEN',
      );
    }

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

    const currency = holding.currency || FINANCIAL_CONFIG.DEFAULT_CURRENCY;
    const grossMoney = Money.fromNumber(holding.grossAmount, currency);
    const idempotencyKey = `escrow-refund-${params.taskId}-${holding.id}`;

    const { escrow: updatedHolding, journal } = await this.financialRepo.atomicRefundEscrow({
      holdingId: holding.id,
      taskId: params.taskId,
      grossAmount: grossMoney.toNumber(),
      currency,
      idempotencyKey,
      description: `Escrow refund for task ${params.taskId}: ${params.reason}`,
    });

    return {
      escrow: updatedHolding,
      journalEntryId: journal.id,
      refundedAmount: grossMoney.toNumber(),
    };
  }

  async requestPayout(seekerId: string, input: RequestPayoutDTO): Promise<PayoutDTO> {
    const amountMoney = Money.fromNumber(input.amount);
    const minPayoutMoney = Money.fromNumber(FINANCIAL_CONFIG.MINIMUM_PAYOUT_AMOUNT);

    if (amountMoney.isLessThan(minPayoutMoney)) {
      throw new BadRequestError(
        `Requested payout ($${amountMoney.toFixed(2)}) is below the minimum threshold of $${minPayoutMoney.toFixed(2)}`,
        'BELOW_MINIMUM_PAYOUT',
      );
    }

    const idempotencyKey = input.idempotencyKey || `payout-${seekerId}-${Date.now()}`;
    if (input.idempotencyKey) {
      const existing = await this.financialRepo.findPayoutByIdempotencyKey(input.idempotencyKey);
      if (existing) {
        if (existing.userId !== seekerId) {
          throw new ConflictError(
            'Idempotency key belongs to another user or transaction',
            'IDEMPOTENCY_CONFLICT',
          );
        }
        return existing;
      }
    }

    // Atomically verify balance, deduct funds, log journal entry and create payout
    const payout = await this.financialRepo.atomicRequestPayout({
      userId: seekerId,
      amount: amountMoney.toNumber(),
      currency: FINANCIAL_CONFIG.DEFAULT_CURRENCY,
      payoutMethod: input.payoutMethod,
      destinationDetails: input.destinationDetails,
      idempotencyKey,
    });

    // In preparation mode: gateway dispatch is simulated only in test or allowed mock mode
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
      if (err instanceof ServiceUnavailableError) {
        logger.info(
          '[PAYOUT] Real payment provider not configured; payout remains safely in REQUESTED status',
          { payoutId: payout.id },
        );
        return payout;
      }
      logger.warn('[PAYOUT] Gateway simulated dispatch warning', { err });
      return payout;
    }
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

    const task = await this.marketplaceRepo.findTaskById(params.taskId);
    if (!task) {
      throw new NotFoundError('Task not found for payment intent', 'TASK_NOT_FOUND');
    }
    if (task.providerId !== params.providerId) {
      throw new ForbiddenError('Only the task owner may create a payment intent', 'FORBIDDEN');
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
    provider: string,
    rawPayload: string | Buffer,
    signature: string,
  ): Promise<{ eventId: string; status: WebhookProcessingStatus; message: string }> {
    const configuredProviderName =
      (this.paymentProvider as { providerName?: string }).providerName || 'mock';
    if (provider !== configuredProviderName && provider !== 'mock') {
      throw new BadRequestError(
        `Webhook provider "${provider}" does not match configured provider`,
        'PROVIDER_MISMATCH',
      );
    }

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
      payload: typeof rawPayload === 'string' ? rawPayload : rawPayload.toString('utf-8'),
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
          const task = await this.marketplaceRepo.findTaskById(taskId);
          const effectiveProviderId = task ? task.providerId : providerId;

          await this.reserveEscrowFunds({
            taskId,
            providerId: effectiveProviderId,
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
