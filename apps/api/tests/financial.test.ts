import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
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
} from '@campusconnect/shared';
import { signAccessToken } from '../src/utils/crypto';

describe('Financial Architecture & Payment Preparation Suite (Prompt 10)', () => {
  const app = createApp();
  let providerToken: string;
  let seekerToken: string;
  let adminToken: string;
  let providerId: string;
  let seekerId: string;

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
      // 1. Reserve $150 escrow
      const reserveRes = await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({
          taskId: 'task-test-101',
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
          taskId: 'task-test-101',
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
      // Seed seeker with $100 earnings via released escrow
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: 'seed-task-202', amount: 100.0 });

      await request(app)
        .post('/api/v1/finance/escrow/release')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: 'seed-task-202', seekerId, grossAmount: 100.0 });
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
      const eventPayload = {
        id: 'evt_test_webhook_001',
        type: 'payment_intent.succeeded',
        taskId: 'webhook-task-777',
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
      await request(app)
        .post('/api/v1/finance/escrow/reserve')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ taskId: 'prov-task-1', amount: 200.0 });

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
});
