import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { randomUUID } from 'crypto';
import { createApp } from '../src/app';
import {
  defaultAuthRepository,
  defaultMarketplaceRepository,
  defaultFinancialRepository,
} from '../src/repositories';
import {
  UserRole,
  EscrowStatus,
  PayoutStatus,
  WebhookProcessingStatus,
  Money,
  AccountType,
  TaskType,
} from '@campusconnect/shared';
import { signAccessToken } from '../src/utils/crypto';
import {
  resolvePaymentProvider,
  DisabledPaymentProvider,
  MockPaymentProvider,
  defaultMockPaymentProvider,
} from '../src/services/payment';
import { ServiceUnavailableError } from '../src/errors/AppError';

describe('Financial Architecture & Payment Preparation Suite (Prompt 10)', () => {
  const app = createApp();
  let providerToken: string;
  let seekerToken: string;
  let adminToken: string;
  let providerId: string;
  let seekerId: string;

  async function createTestTaskWithAssignment(params: {
    providerId: string;
    seekerId: string;
    budget: number;
    title?: string;
  }) {
    const task = await defaultMarketplaceRepository.createTask({
      providerId: params.providerId,
      categoryId: 'cat-tutoring-01',
      title: params.title || 'Calculus Tutoring Session',
      slug: `test-task-${randomUUID()}`,
      description: 'Provide 2 hours of calculus exam preparation assistance.',
      budget: params.budget,
      deadline: new Date(Date.now() + 86400000 * 7).toISOString(),
      taskType: TaskType.REMOTE,
    });

    const appEntity = await defaultMarketplaceRepository.createApplication({
      taskId: task.id,
      seekerId: params.seekerId,
      coverNote: 'Experienced math tutor available.',
      proposedRate: params.budget,
    });

    const assignment = await defaultMarketplaceRepository.acceptApplicationAndAssign(
      appEntity.id,
      task.id,
      params.seekerId,
      params.budget,
      new Date(Date.now() + 86400000 * 7),
    );

    return { task, assignment };
  }

  beforeEach(async () => {
    defaultAuthRepository.clearMemory?.();
    defaultMarketplaceRepository.clearMemory?.();
    defaultFinancialRepository.clearMemory?.();

    // 1. Register Task Provider
    const provReg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Dr. Jane',
      lastName: 'Foster',
      email: 'foster@stanford.edu',
      password: 'ProviderPass123!',
      confirmPassword: 'ProviderPass123!',
      universityName: 'Stanford University',
      role: UserRole.TASK_PROVIDER,
      termsAccepted: true,
    });
    providerToken = provReg.body.data.accessToken;
    providerId = provReg.body.data.user.id;

    // 2. Register Work Seeker
    const seekerReg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Alex',
      lastName: 'Rivera',
      email: 'rivera@stanford.edu',
      password: 'SeekerPass123!',
      confirmPassword: 'SeekerPass123!',
      universityName: 'Stanford University',
      role: UserRole.WORK_SEEKER,
      termsAccepted: true,
    });
    seekerToken = seekerReg.body.data.accessToken;
    seekerId = seekerReg.body.data.user.id;

    // 3. Trusted Server-Side Admin Token
    adminToken = signAccessToken({
      userId: 'admin-finance-001',
      email: 'finance-admin@stanford.edu',
      roles: [UserRole.ADMIN],
      activeRole: UserRole.ADMIN,
    });
  });

  describe('1. Exact Money Arithmetic & Double-Entry Invariants', () => {
    it('calculates platform fee and net worker amounts with exact precision', () => {
      const gross = Money.fromNumber(100.0);
      const fee = gross.percentage(10); // 10%
      const net = gross.subtract(fee);

      expect(gross.toNumber()).toBe(100.0);
      expect(fee.toNumber()).toBe(10.0);
      expect(net.toNumber()).toBe(90.0);
      expect(gross.equals(net.add(fee))).toBe(true);

      // Fractional test: $99.99
      const grossFraction = Money.fromString('99.99');
      const feeFraction = grossFraction.percentage(10); // 9.999 -> rounds to $10.00
      const netFraction = grossFraction.subtract(feeFraction);
      expect(grossFraction.equals(netFraction.add(feeFraction))).toBe(true);
    });

    it('enforces balanced debits and credits on escrow reservation and release', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 150.0,
      });

      // 1. Reserve $150 escrow
      const reserveRes = await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: task.id,
          amount: 150.0,
        });

      expect(reserveRes.status).toBe(201);
      expect(reserveRes.body.data.grossAmount).toBe(150.0);
      expect(reserveRes.body.data.platformFee).toBe(15.0);
      expect(reserveRes.body.data.netAmount).toBe(135.0);
      expect(reserveRes.body.data.status).toBe(EscrowStatus.RESERVED);

      // 2. Release escrow to seeker
      const releaseRes = await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: task.id,
          seekerId,
          grossAmount: 150.0,
        });

      expect(releaseRes.status).toBe(200);
      expect(releaseRes.body.data.grossAmount).toBe(150.0);
      expect(releaseRes.body.data.platformFeeAmount).toBe(15.0);
      expect(releaseRes.body.data.netWorkerAmount).toBe(135.0);

      // 3. Verify seeker earnings endpoint reflects $135 net available
      const earningsRes = await request(app)
        .get('/api/v1/finance/seeker/earnings')
        .set('Authorization', `Bearer ${seekerToken}`);

      expect(earningsRes.status).toBe(200);
      expect(earningsRes.body.data.availableToWithdraw).toBe(135.0);
      expect(earningsRes.body.data.lifetimeEarnings).toBe(135.0);
      expect(earningsRes.body.data.gatewayIntegrationStatus).toBe('PREPARATION_MODE');

      // 4. Verify admin reconciliation reports global balance
      const reconRes = await request(app)
        .get('/api/v1/finance/reconciliation')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(reconRes.status).toBe(200);
      expect(reconRes.body.data.isGloballyBalanced).toBe(true);
      expect(reconRes.body.data.imbalanceAmount).toBe(0);
      expect(reconRes.body.data.totalDebits).toBe(reconRes.body.data.totalCredits);
    });
  });

  describe('2. Wallet Balances & Payout Workflow', () => {
    beforeEach(async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 100.0,
      });

      // Seed seeker with $100 earnings via released escrow
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 100.0 });

      await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, seekerId, grossAmount: 100.0 });
      // Seeker now has $90.00 available balance
    });

    it('rejects payout below minimum $10.00 threshold', async () => {
      const res = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 5.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: {
            method: 'DIRECT_DEPOSIT',
            bankName: 'Test Bank',
            accountLast4: '4321',
          },
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('BELOW_MINIMUM_PAYOUT');
    });

    it('rejects payout exceeding available wallet balance', async () => {
      const res = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 150.0, // only $90 available
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: {
            method: 'DIRECT_DEPOSIT',
            bankName: 'Test Bank',
            accountLast4: '4321',
          },
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INSUFFICIENT_FUNDS');
    });

    it('processes valid payout and enforces idempotency', async () => {
      const idempotencyKey = 'unique-payout-key-12345';

      // 1. Submit payout request for $50.00
      const payoutRes = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 50.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: {
            method: 'DIRECT_DEPOSIT',
            bankName: 'Campus Credit Union',
            accountLast4: '9876',
            routingNumberMasked: '*****1234',
          },
          idempotencyKey,
        });

      expect(payoutRes.status).toBe(201);
      expect(payoutRes.body.data.amount).toBe(50.0);
      expect(payoutRes.body.data.status).toBe(PayoutStatus.PROCESSING);
      expect(payoutRes.body.message).toContain('preparation mode');

      // 2. Verify wallet reduced from $90 to $40
      const earningsRes = await request(app)
        .get('/api/v1/finance/seeker/earnings')
        .set('Authorization', `Bearer ${seekerToken}`);

      expect(earningsRes.body.data.availableToWithdraw).toBe(40.0);

      // 3. Repeat submission with same idempotency key returns existing payout without double-deduction
      const duplicateRes = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 50.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: {
            method: 'DIRECT_DEPOSIT',
            bankName: 'Campus Credit Union',
            accountLast4: '9876',
          },
          idempotencyKey,
        });

      expect(duplicateRes.status).toBe(201);
      expect(duplicateRes.body.data.id).toBe(payoutRes.body.data.id);

      // Available balance is still $40.00
      const checkRes = await request(app)
        .get('/api/v1/finance/seeker/earnings')
        .set('Authorization', `Bearer ${seekerToken}`);
      expect(checkRes.body.data.availableToWithdraw).toBe(40.0);
    });
  });

  describe('3. Webhook Audit Log & Signature Verification', () => {
    it('rejects webhooks without signature', async () => {
      const res = await request(app)
        .post('/api/v1/finance/webhooks/mock')
        .send({ type: 'payment_intent.succeeded', id: 'evt_123' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('SIGNATURE_MISSING');
    });

    it('rejects webhooks with invalid signature', async () => {
      const res = await request(app)
        .post('/api/v1/finance/webhooks/mock')
        .set('x-signature', 'invalid-tampered-signature')
        .send({ type: 'payment_intent.succeeded', id: 'evt_123' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_WEBHOOK_SIGNATURE');
    });

    it('processes valid webhook idempotently and records audit entry', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 80.0,
      });

      const eventPayload = {
        id: 'evt_test_webhook_001',
        type: 'payment_intent.succeeded',
        taskId: task.id,
        amount: 80.0,
        providerId,
      };

      // First webhook delivery
      const firstRes = await request(app)
        .post('/api/v1/finance/webhooks/mock')
        .set('x-signature', 'valid-mock-signature')
        .send(eventPayload);

      expect(firstRes.status).toBe(200);
      expect(firstRes.body.data.status).toBe(WebhookProcessingStatus.PROCESSED);

      // Second webhook delivery with identical event ID
      const secondRes = await request(app)
        .post('/api/v1/finance/webhooks/mock')
        .set('x-signature', 'valid-mock-signature')
        .send(eventPayload);

      expect(secondRes.status).toBe(200);
      expect(secondRes.body.data.message).toContain('Duplicate webhook event ignored');
    });
  });

  describe('4. Provider Escrow Overview & Security Boundaries', () => {
    it('fetches provider escrow holding statistics', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 200.0,
      });

      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 200.0 });

      const res = await request(app)
        .get('/api/v1/finance/provider/escrow')
        .set('Authorization', `Bearer ${providerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalReservedFunds).toBe(200.0);
      expect(res.body.data.activeContractsCount).toBe(1);
      expect(res.body.data.gatewayIntegrationStatus).toBe('PREPARATION_MODE');
      expect(res.body.data.holdings.length).toBe(1);
    });

    it('prevents non-admin user from accessing reconciliation audit', async () => {
      const res = await request(app)
        .get('/api/v1/finance/reconciliation')
        .set('Authorization', `Bearer ${seekerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('5. Financial Security Hardening Suite (Prompt 10 Corrections)', () => {
    let secondSeekerToken: string;
    let secondSeekerId: string;

    beforeEach(async () => {
      const reg = await request(app).post('/api/v1/auth/register').send({
        firstName: 'Sam',
        lastName: 'Chen',
        email: 'sam.chen@stanford.edu',
        password: 'OtherSeekerPass123!',
        confirmPassword: 'OtherSeekerPass123!',
        universityName: 'Stanford University',
        role: UserRole.WORK_SEEKER,
        termsAccepted: true,
      });
      secondSeekerToken = reg.body.data.accessToken;
      secondSeekerId = reg.body.data.user.id;
    });

    it('prevents unauthorized users from reserving, releasing or refunding escrow', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 250.0,
      });

      // 1. Seeker attempts to reserve escrow on provider's task
      const unauthorizedReserve = await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({ taskId: task.id, amount: 250.0 });

      expect(unauthorizedReserve.status).toBe(403);
      expect(unauthorizedReserve.body.error.code).toBe('FORBIDDEN');

      // 2. Provider reserves escrow legitimately
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 250.0 });

      // 3. Seeker attempts to release escrow
      const unauthorizedRelease = await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({ taskId: task.id, grossAmount: 250.0 });

      expect(unauthorizedRelease.status).toBe(403);
      expect(unauthorizedRelease.body.error.code).toBe('FORBIDDEN');

      // 4. Seeker attempts to refund escrow
      const unauthorizedRefund = await request(app)
        .post('/api/v1/finance/escrow/refund')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({ taskId: task.id, reason: 'Unauthorized cancellation attempt' });

      expect(unauthorizedRefund.status).toBe(403);
      expect(unauthorizedRefund.body.error.code).toBe('FORBIDDEN');
    });

    it('strictly derives seeker from verified assignment ignoring spoofed seekerId in request body', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId, // verified worker
        budget: 100.0,
      });

      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 100.0 });

      // Provider maliciously or accidentally submits secondSeekerId in release body
      const releaseRes = await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: task.id,
          seekerId: secondSeekerId, // Attacker or spoofed ID
          grossAmount: 100.0,
        });

      expect(releaseRes.status).toBe(200);

      // Verified seeker receives the $90.00
      const verifiedSeekerEarnings = await request(app)
        .get('/api/v1/finance/seeker/earnings')
        .set('Authorization', `Bearer ${seekerToken}`);
      expect(verifiedSeekerEarnings.body.data.availableToWithdraw).toBe(90.0);

      // Spoofed second seeker received $0
      const spoofedSeekerEarnings = await request(app)
        .get('/api/v1/finance/seeker/earnings')
        .set('Authorization', `Bearer ${secondSeekerToken}`);
      expect(spoofedSeekerEarnings.body.data.availableToWithdraw).toBe(0.0);
    });

    it('allows authorized provider to refund escrow and updates status to REFUNDED', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 120.0,
      });

      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 120.0 });

      // Provider issues refund
      const refundRes = await request(app)
        .post('/api/v1/finance/escrow/refund')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: task.id,
          reason: 'Work seeker was unable to complete the deliverables',
        });

      expect(refundRes.status).toBe(200);
      expect(refundRes.body.data.escrow.status).toBe(EscrowStatus.REFUNDED);
      expect(refundRes.body.data.refundedAmount).toBe(120.0);

      // Subsequent release attempt fails
      const releaseAfterRefund = await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id });

      expect(releaseAfterRefund.status).toBe(400);
      expect(releaseAfterRefund.body.error.code).toBe('INVALID_ESCROW_STATUS');
    });

    it('rejects webhooks targeting unsupported provider in path', async () => {
      const res = await request(app)
        .post('/api/v1/finance/webhooks/unsupported_gateway')
        .set('x-signature', 'valid-mock-signature')
        .send({ type: 'payment_intent.succeeded', id: 'evt_mismatch' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('PROVIDER_MISMATCH');
    });

    it('prevents cross-user idempotency key collision on payout requests', async () => {
      // Seed first seeker with earnings
      const { task: task1 } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 100.0,
      });
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task1.id, amount: 100.0 });
      await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task1.id });

      // Seed second seeker with earnings
      const { task: task2 } = await createTestTaskWithAssignment({
        providerId,
        seekerId: secondSeekerId,
        budget: 100.0,
      });
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task2.id, amount: 100.0 });
      await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task2.id });

      const sharedKey = 'cross-user-idempotency-probe-123';

      // 1. First seeker requests payout
      const firstPayout = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 30.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: { method: 'DIRECT_DEPOSIT', accountLast4: '1111' },
          idempotencyKey: sharedKey,
        });
      expect(firstPayout.status).toBe(201);

      // 2. Second seeker attempts to reuse the same idempotency key
      const secondPayout = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${secondSeekerToken}`)
        .send({
          amount: 30.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: { method: 'DIRECT_DEPOSIT', accountLast4: '2222' },
          idempotencyKey: sharedKey,
        });

      expect(secondPayout.status).toBe(409);
      expect(secondPayout.body.error.code).toBe('IDEMPOTENCY_CONFLICT');
    });

    it('strictly rejects unsupported currency codes', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 100.0,
      });

      const res = await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: task.id,
          amount: 100.0,
          currency: 'EUR',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('CURRENCY_MISMATCH');
    });

    it('enforces Money arithmetic currency consistency', () => {
      const usdMoney = Money.fromNumber(50, 'USD');
      const eurMoney = Money.fromNumber(50, 'EUR');

      expect(() => usdMoney.add(eurMoney)).toThrow('Currency mismatch');
      expect(() => usdMoney.subtract(eurMoney)).toThrow('Currency mismatch');
      expect(() => usdMoney.isGreaterThan(eurMoney)).toThrow('Currency mismatch');
    });

    it('resolves DisabledPaymentProvider in production environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      try {
        process.env.NODE_ENV = 'production';
        const provider = resolvePaymentProvider();
        expect(provider).toBeInstanceOf(DisabledPaymentProvider);

        await expect(
          provider.createPaymentIntent({
            amount: 50,
            currency: 'USD',
            taskId: 't1',
            providerId: 'p1',
          }),
        ).rejects.toThrow(ServiceUnavailableError);

        await expect(
          provider.createPayout({
            userId: 'u1',
            amount: 50,
            currency: 'USD',
            payoutMethod: 'DIRECT_DEPOSIT',
            destinationDetails: {
              method: 'DIRECT_DEPOSIT',
            },
            idempotencyKey: 'k1',
          }),
        ).rejects.toThrow(ServiceUnavailableError);
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });

    it('rejects test signature header in non-test environment', () => {
      const originalEnv = process.env.NODE_ENV;
      try {
        process.env.NODE_ENV = 'development';
        const mockProvider = new MockPaymentProvider('secret');
        const isValid = mockProvider.verifyWebhookSignature('payload', 'valid-mock-signature');
        expect(isValid).toBe(false);
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });

    it('verifies that wallet balances and double-entry ledger reconcile completely', async () => {
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 200.0,
      });

      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 200.0 });

      await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id });

      const recon = await defaultFinancialRepository.verifyLedgerIntegrity();
      expect(recon.isGloballyBalanced).toBe(true);
      expect(recon.imbalanceAmount).toBe(0);
      expect(recon.walletAudit.walletsWithNegativeBalance).toBe(0);
      expect(recon.walletAudit.discrepancies.length).toBe(0);
    });
  });

  describe('6. Production Mock Provider Protection & Persistent Currency Safeguards (Final Financial Corrections)', () => {
    it('strictly forbids MockPaymentProvider in production even if ALLOW_MOCK_PAYMENTS=true', () => {
      const originalEnv = process.env.NODE_ENV;
      const originalAllowMock = process.env.ALLOW_MOCK_PAYMENTS;
      try {
        process.env.NODE_ENV = 'production';
        process.env.ALLOW_MOCK_PAYMENTS = 'true';

        // 1. resolvePaymentProvider() must return DisabledPaymentProvider in production
        const provider = resolvePaymentProvider();
        expect(provider).toBeInstanceOf(DisabledPaymentProvider);

        // 2. new MockPaymentProvider() must throw an error in production
        expect(() => new MockPaymentProvider('test-secret')).toThrow(
          '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
        );

        // 3. Accessing defaultMockPaymentProvider methods must throw in production
        expect(() => defaultMockPaymentProvider.verifyWebhookSignature('payload', 'sig')).toThrow(
          '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
        );
      } finally {
        process.env.NODE_ENV = originalEnv;
        process.env.ALLOW_MOCK_PAYMENTS = originalAllowMock;
      }
    });

    it('returns DisabledPaymentProvider in production when ALLOW_MOCK_PAYMENTS=false', () => {
      const originalEnv = process.env.NODE_ENV;
      const originalAllowMock = process.env.ALLOW_MOCK_PAYMENTS;
      try {
        process.env.NODE_ENV = 'production';
        process.env.ALLOW_MOCK_PAYMENTS = 'false';

        const provider = resolvePaymentProvider();
        expect(provider).toBeInstanceOf(DisabledPaymentProvider);

        expect(() => new MockPaymentProvider()).toThrow(
          '[PAYMENT_SECURITY] MockPaymentProvider is strictly forbidden in production environment.',
        );
      } finally {
        process.env.NODE_ENV = originalEnv;
        process.env.ALLOW_MOCK_PAYMENTS = originalAllowMock;
      }
    });

    it('resolves MockPaymentProvider only in explicitly enabled non-production development', () => {
      const originalEnv = process.env.NODE_ENV;
      const originalAllowMock = process.env.ALLOW_MOCK_PAYMENTS;
      try {
        // In development without ALLOW_MOCK_PAYMENTS -> Disabled
        process.env.NODE_ENV = 'development';
        delete process.env.ALLOW_MOCK_PAYMENTS;
        expect(resolvePaymentProvider()).toBeInstanceOf(DisabledPaymentProvider);

        // In development with ALLOW_MOCK_PAYMENTS=false -> Disabled
        process.env.ALLOW_MOCK_PAYMENTS = 'false';
        expect(resolvePaymentProvider()).toBeInstanceOf(DisabledPaymentProvider);

        // In development with ALLOW_MOCK_PAYMENTS=true -> Mock enabled
        process.env.ALLOW_MOCK_PAYMENTS = 'true';
        expect(resolvePaymentProvider()).toBeInstanceOf(MockPaymentProvider);
      } finally {
        process.env.NODE_ENV = originalEnv;
        process.env.ALLOW_MOCK_PAYMENTS = originalAllowMock;
      }
    });

    it('explicitly stores and validates persistent currency on all financial records', async () => {
      // 1. Verify Wallet currency
      const wallet = await defaultFinancialRepository.getOrCreateWallet(seekerId);
      expect(wallet.currency).toBe('USD');

      // 2. Verify Ledger Account currency
      const userAccount = await defaultFinancialRepository.getUserAccount(seekerId);
      expect(userAccount.currency).toBe('USD');

      const sysAccount = await defaultFinancialRepository.getOrCreateSystemAccount(
        'ESCROW_CUSTODY',
        'Escrow Custody Account',
        AccountType.ASSET,
      );
      expect(sysAccount.currency).toBe('USD');

      // 3. Verify Escrow Holding currency
      const { task } = await createTestTaskWithAssignment({
        providerId,
        seekerId,
        budget: 150.0,
      });

      const reserveRes = await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id, amount: 150.0 });

      expect(reserveRes.status).toBe(201);
      expect(reserveRes.body.data.currency).toBe('USD');

      // 4. Verify Journal Entry and Ledger Entries currency
      const journals = await defaultFinancialRepository.listJournalEntries(1);
      expect(journals.length).toBeGreaterThan(0);
      expect(journals[0].currency).toBe('USD');
      for (const line of journals[0].lines) {
        expect(line.currency).toBe('USD');
      }

      // 5. Release Escrow and verify Payout currency
      const releaseRes = await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: task.id });

      expect(releaseRes.status).toBe(200);

      const payoutRes = await request(app)
        .post('/api/v1/finance/payouts')
        .set('Authorization', `Bearer ${seekerToken}`)
        .send({
          amount: 50.0,
          payoutMethod: 'DIRECT_DEPOSIT',
          destinationDetails: { method: 'DIRECT_DEPOSIT', bankName: 'Chase', accountLast4: '9988' },
        });

      expect(payoutRes.status).toBe(201);
      expect(payoutRes.body.data.currency).toBe('USD');

      // 6. Transaction History currency
      const txHistory = await defaultFinancialRepository.listUserTransactionHistory(seekerId);
      expect(txHistory.length).toBeGreaterThan(0);
      for (const item of txHistory) {
        expect(item.currency).toBe('USD');
      }

      // 7. Wallet balance reconciliation integrity with currency
      const recon = await defaultFinancialRepository.reconcileWalletBalances(seekerId);
      expect(recon.difference).toBe(0);
    });
  });
});
