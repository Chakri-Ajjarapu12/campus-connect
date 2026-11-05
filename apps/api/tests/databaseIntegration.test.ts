import { describe, it, expect, afterAll } from 'vitest';
import net from 'net';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { prisma } from '../src/config/db';
import { PrismaHealthRepository } from '../src/repositories/implementations/PrismaHealthRepository';
import { PrismaAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { PrismaMarketplaceRepository } from '../src/repositories/implementations/PrismaMarketplaceRepository';
import { PrismaFinancialRepository } from '../src/repositories/implementations/PrismaFinancialRepository';
import { HealthService } from '../src/services/implementations/HealthService';
import { AuthService } from '../src/services/implementations/AuthService';
import { MarketplaceService } from '../src/services/implementations/MarketplaceService';
import { FinancialService } from '../src/services/implementations/FinancialService';
import { HealthController } from '../src/controllers/health.controller';
import express from 'express';
import request from 'supertest';
import { UserRole, TaskType, EscrowStatus, PayoutStatus } from '@campusconnect/shared';
import { AppError } from '../src/errors/AppError';

describe('Complete Backend and Database Integration Suite (Prompt 7)', () => {
  describe('PostgreSQL TCP Connectivity Probe', () => {
    it('verifies PostgreSQL port 5432 is accepting TCP connections on localhost', async () => {
      const isPortOpen = await new Promise<boolean>((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(2000);

        socket.connect(5432, '127.0.0.1', () => {
          socket.destroy();
          resolve(true);
        });

        socket.on('error', () => {
          socket.destroy();
          resolve(false);
        });

        socket.on('timeout', () => {
          socket.destroy();
          resolve(false);
        });
      });

      // Port 5432 is open and listening locally
      expect(isPortOpen).toBe(true);
    });
  });

  describe('Database Credential & Authentication Status', () => {
    it('accurately captures authentication status without crashing the process', async () => {
      const repo = new PrismaHealthRepository(prisma);
      const status = await repo.checkDatabaseConnection(1000);

      expect(['connected', 'disconnected']).toContain(status.status);
      expect(typeof status.responseTimeMs).toBe('number');
      // Must not leak connection strings or passwords in status message
      expect(status.message).not.toContain('postgresql://');
      expect(status.message).not.toContain('password');
      expect(status.message).not.toContain('campusconnect_secret');
    });
  });

  describe('Prisma Migration Files & SQL Constraints Integrity', () => {
    const migrationsDir = path.resolve(__dirname, '../prisma/migrations');

    it('verifies that all three authoritative migration directories exist', () => {
      expect(fs.existsSync(migrationsDir)).toBe(true);
      const subdirs = fs.readdirSync(migrationsDir);

      expect(subdirs.some((d) => d.includes('init_campusconnect_schema'))).toBe(true);
      expect(subdirs.some((d) => d.includes('add_database_check_constraints'))).toBe(true);
      expect(subdirs.some((d) => d.includes('add_persistent_currency'))).toBe(true);
    });

    it('verifies persistent currency migration defines ISO check constraints', () => {
      const currencyMigration = path.resolve(
        migrationsDir,
        '20261104020000_add_persistent_currency/migration.sql',
      );
      expect(fs.existsSync(currencyMigration)).toBe(true);
      const sql = fs.readFileSync(currencyMigration, 'utf8');

      expect(sql).toContain('check_ledger_account_currency_iso');
      expect(sql).toContain('check_journal_entry_currency_iso');
      expect(sql).toContain('check_ledger_entry_currency_iso');
      expect(sql).toContain('check_wallet_currency_iso');
      expect(sql).toContain('check_escrow_holding_currency_iso');
      expect(sql).toContain('check_payout_currency_iso');
    });

    it('verifies check constraints SQL defines all required data integrity guards', () => {
      const constraintMigration = path.resolve(
        migrationsDir,
        '20261104010000_add_database_check_constraints/migration.sql',
      );
      expect(fs.existsSync(constraintMigration)).toBe(true);

      const sql = fs.readFileSync(constraintMigration, 'utf8');

      // 1. Review rating range [1..5]
      expect(sql).toContain('check_review_rating_range');
      expect(sql).toContain('"rating" >= 1 AND "rating" <= 5');

      // 2. Wallet balances non-negative
      expect(sql).toContain('check_wallet_available_balance_non_negative');
      expect(sql).toContain('"available_balance" >= 0.00');
      expect(sql).toContain('check_wallet_pending_balance_non_negative');
      expect(sql).toContain('check_wallet_lifetime_earnings_non_negative');

      // 3. Task budget positive
      expect(sql).toContain('check_task_budget_positive');
      expect(sql).toContain('"budget" > 0.00');

      // 4. Financial ledger entries positive
      expect(sql).toContain('check_ledger_entry_amount_positive');
      expect(sql).toContain('"amount" > 0.00');

      // 5. Escrow and payout amounts
      expect(sql).toContain('check_escrow_gross_amount_non_negative');
      expect(sql).toContain('check_payout_amount_positive');
    });
  });

  describe('Readiness Probe & Dependency Injection Integration', () => {
    it('readiness controller returns 200 when database dependency connects', async () => {
      const mockConnectedRepo = {
        checkDatabaseConnection: async () => ({
          status: 'connected' as const,
          responseTimeMs: 3,
          message: 'Database operational',
        }),
      };

      const service = new HealthService(mockConnectedRepo);
      const controller = new HealthController(service);

      const app = express();
      app.get('/api/v1/ready', controller.getReadiness);

      const res = await request(app).get('/api/v1/ready');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ready');
      expect(res.body.data.dependencies.database.status).toBe('connected');
    });

    it('readiness controller returns 503 when database dependency is unreachable', async () => {
      const mockDisconnectedRepo = {
        checkDatabaseConnection: async () => ({
          status: 'disconnected' as const,
          responseTimeMs: 50,
          message: 'Database connection unavailable',
        }),
      };

      const service = new HealthService(mockDisconnectedRepo);
      const controller = new HealthController(service);

      const app = express();
      app.get('/api/v1/ready', controller.getReadiness);

      const res = await request(app).get('/api/v1/ready');

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.data.status).toBe('not_ready');
      expect(res.body.error.code).toBe('DEPENDENCY_UNAVAILABLE');
      expect(res.body.data.dependencies.database.status).toBe('disconnected');
    });
  });

  describe('Live PostgreSQL Persistence & Repository Audit', () => {
    const authRepo = new PrismaAuthRepository(prisma);
    const marketplaceRepo = new PrismaMarketplaceRepository(prisma);
    const financialRepo = new PrismaFinancialRepository(prisma);

    const authService = new AuthService(authRepo);
    const marketplaceService = new MarketplaceService(marketplaceRepo);
    const financialService = new FinancialService(financialRepo, marketplaceRepo);

    const testRunId = crypto.randomUUID().slice(0, 8);
    const providerEmail = `pg.provider.${testRunId}@stanford.edu`;
    const seekerEmail = `pg.seeker.${testRunId}@stanford.edu`;
    const rawPassword = 'Password123!Valid';

    let providerId: string;
    let seekerId: string;
    let taskId: string;
    let applicationId: string;
    let assignmentId: string;
    let submissionId: string;
    let holdingId: string;
    let payoutId: string;

    it('verifies user registration creates a real user and profile in PostgreSQL', async () => {
      const providerReg = await authService.register({
        firstName: 'Postgres',
        lastName: 'Provider',
        email: providerEmail,
        password: rawPassword,
        confirmPassword: rawPassword,
        universityName: 'Stanford University',
        role: UserRole.TASK_PROVIDER,
        termsAccepted: true,
      });

      providerId = providerReg.user.id;
      expect(providerId).toBeDefined();

      const seekerReg = await authService.register({
        firstName: 'Postgres',
        lastName: 'Seeker',
        email: seekerEmail,
        password: rawPassword,
        confirmPassword: rawPassword,
        universityName: 'Stanford University',
        role: UserRole.WORK_SEEKER,
        termsAccepted: true,
      });

      seekerId = seekerReg.user.id;
      expect(seekerId).toBeDefined();

      // Verify direct PostgreSQL persistence
      const dbProvider = await prisma.user.findUnique({
        where: { email: providerEmail },
        include: { profile: true, roles: { include: { role: true } } },
      });

      expect(dbProvider).not.toBeNull();
      expect(dbProvider?.id).toBe(providerId);
      expect(dbProvider?.passwordHash).not.toBe(rawPassword);
      expect(dbProvider?.passwordHash.startsWith('$2')).toBe(true);
      expect(dbProvider?.profile?.firstName).toBe('Postgres');
      expect(dbProvider?.profile?.universityName).toBe('Stanford University');
      expect(dbProvider?.roles.some((r) => r.role.name === 'TASK_PROVIDER')).toBe(true);
    });

    it('verifies login retrieves and authenticates persisted user against PostgreSQL', async () => {
      const loginRes = await authService.login({
        email: providerEmail,
        password: rawPassword,
      });

      expect(loginRes.accessToken).toBeDefined();
      expect(loginRes.rawRefreshToken).toBeDefined();
      expect(loginRes.user.id).toBe(providerId);

      // Verify refresh token persisted in PostgreSQL
      const dbRefreshTokens = await prisma.refreshToken.findMany({
        where: { userId: providerId },
      });
      expect(dbRefreshTokens.length).toBeGreaterThan(0);
      expect(dbRefreshTokens[0].isRevoked).toBe(false);

      // Verify invalid credentials reject
      await expect(
        authService.login({
          email: providerEmail,
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow();
    });

    it('verifies marketplace operations persist tasks, applications, assignments, and submissions in PostgreSQL', async () => {
      const category = await prisma.taskCategory.findFirst({ where: { isActive: true } });
      expect(category).not.toBeNull();

      const taskSlug = `pg-audit-task-${testRunId}`;
      const task = await marketplaceService.createTask(providerId, {
        title: `Postgres Task ${testRunId}`,
        slug: taskSlug,
        description: 'Verify PostgreSQL marketplace workflow end-to-end.',
        categoryId: category!.id,
        budget: 150.0,
        taskType: TaskType.REMOTE,
        deadline: new Date(Date.now() + 86400000 * 5).toISOString(),
      });

      taskId = task.id;

      // Verify task in PostgreSQL
      const dbTask = await prisma.task.findUnique({ where: { id: taskId } });
      expect(dbTask).not.toBeNull();
      expect(Number(dbTask?.budget)).toBe(150.0);
      expect(dbTask?.status).toBe('OPEN');

      // Seeker applies for task
      const app = await marketplaceService.applyForTask(taskId, seekerId, {
        coverNote: 'Experienced student applicant.',
        proposedRate: 150.0,
      });
      applicationId = app.id;

      const dbApp = await prisma.application.findUnique({ where: { id: applicationId } });
      expect(dbApp).not.toBeNull();
      expect(dbApp?.status).toBe('PENDING');

      // Provider accepts application
      const assignment = await marketplaceService.acceptApplication(applicationId, providerId);
      assignmentId = assignment.id;

      const dbAssignment = await prisma.taskAssignment.findUnique({ where: { id: assignmentId } });
      expect(dbAssignment).not.toBeNull();
      expect(dbAssignment?.status).toBe('ACTIVE');

      // Seeker submits work
      const submission = await marketplaceService.submitWork(assignmentId, seekerId, {
        submissionNotes: 'All deliverables uploaded to verification repo.',
        externalLinks: ['https://github.com/campusconnect/audit-pg'],
      });
      submissionId = submission.id;

      const dbSubmission = await prisma.workSubmission.findUnique({ where: { id: submissionId } });
      expect(dbSubmission).not.toBeNull();
      expect(dbSubmission?.status).toBe('SUBMITTED');
    });

    it('verifies financial records persist in PostgreSQL with explicit currency and preparation mode', async () => {
      // 1. Escrow Reservation in PostgreSQL
      const holding = await financialService.reserveEscrowFunds({
        taskId,
        providerId,
        amount: 150.0,
        currency: 'USD',
      });
      holdingId = holding.id;

      const dbHolding = await prisma.escrowHolding.findUnique({ where: { id: holdingId } });
      expect(dbHolding).not.toBeNull();
      expect(dbHolding?.status).toBe('RESERVED');
      expect(Number(dbHolding?.grossAmount)).toBe(150.0);
      expect(Number(dbHolding?.platformFee)).toBe(15.0);
      expect(Number(dbHolding?.netAmount)).toBe(135.0);
      expect(dbHolding?.currency).toBe('USD');

      // 2. Escrow Release in PostgreSQL
      const releaseRes = await financialService.releaseEscrowFunds({
        taskId,
        callerId: providerId,
      });
      expect(releaseRes.netWorkerAmount).toBe(135.0);

      const dbReleasedHolding = await prisma.escrowHolding.findUnique({ where: { id: holdingId } });
      expect(dbReleasedHolding?.status).toBe('RELEASED');
      expect(dbReleasedHolding?.releasedAt).not.toBeNull();

      // 3. Worker Wallet updated in PostgreSQL
      const dbWallet = await prisma.wallet.findUnique({ where: { userId: seekerId } });
      expect(dbWallet).not.toBeNull();
      expect(Number(dbWallet?.availableBalance)).toBe(135.0);
      expect(Number(dbWallet?.lifetimeEarnings)).toBe(135.0);
      expect(dbWallet?.currency).toBe('USD');

      // 4. Double-Entry Journal Entries in PostgreSQL
      const dbJournals = await prisma.journalEntry.findMany({
        where: { relatedTaskId: taskId },
        include: { lines: { include: { account: true } } },
      });
      expect(dbJournals.length).toBe(2); // reservation + release
      for (const j of dbJournals) {
        expect(j.currency).toBe('USD');
        for (const line of j.lines) {
          expect(line.currency).toBe('USD');
          expect(Number(line.amount)).toBeGreaterThan(0);
        }
      }

      // 5. Payout Request in PostgreSQL (preparation mode, no real payment gateway dispatch)
      const payoutKey = `pg-payout-${testRunId}`;
      const payout = await financialService.requestPayout(seekerId, {
        amount: 50.0,
        payoutMethod: 'DIRECT_DEPOSIT',
        destinationDetails: {
          method: 'DIRECT_DEPOSIT',
          bankName: 'Stanford Credit Union',
          accountLast4: '7766',
        },
        idempotencyKey: payoutKey,
      });
      payoutId = payout.id;

      const dbPayout = await prisma.payout.findUnique({ where: { id: payoutId } });
      expect(dbPayout).not.toBeNull();
      expect([PayoutStatus.REQUESTED, PayoutStatus.PROCESSING]).toContain(dbPayout?.status);
      expect(Number(dbPayout?.amount)).toBe(50.0);
      expect(dbPayout?.currency).toBe('USD');

      // Wallet reduced by payout amount in PostgreSQL
      const dbWalletAfterPayout = await prisma.wallet.findUnique({ where: { userId: seekerId } });
      expect(Number(dbWalletAfterPayout?.availableBalance)).toBe(85.0);

      // Ledger integrity audit on PostgreSQL
      const recon = await financialRepo.verifyLedgerIntegrity();
      expect(recon.isGloballyBalanced).toBe(true);
      expect(recon.imbalanceAmount).toBe(0);
    });

    it('verifies that simulated API restart preserves all persisted records', async () => {
      // Simulate API restart by creating separate, isolated client instances
      const restartClient = new PrismaClient();
      try {
        const freshAuth = new PrismaAuthRepository(restartClient);
        const freshMarketplace = new PrismaMarketplaceRepository(restartClient);
        const freshFinancial = new PrismaFinancialRepository(restartClient);

        // Verify user persistence
        const reloadedProvider = await freshAuth.findUserById(providerId);
        expect(reloadedProvider).not.toBeNull();
        expect(reloadedProvider?.email).toBe(providerEmail);

        // Verify task persistence
        const reloadedTask = await freshMarketplace.findTaskById(taskId);
        expect(reloadedTask).not.toBeNull();
        expect(reloadedTask?.id).toBe(taskId);

        // Verify assignment persistence
        const reloadedAssignment = await freshMarketplace.findAssignmentById(assignmentId);
        expect(reloadedAssignment).not.toBeNull();
        expect(reloadedAssignment?.seekerId).toBe(seekerId);

        // Verify escrow holding persistence
        const reloadedHolding = await freshFinancial.findEscrowHoldingByTaskId(taskId);
        expect(reloadedHolding).not.toBeNull();
        expect(reloadedHolding?.status).toBe(EscrowStatus.RELEASED);
        expect(reloadedHolding?.currency).toBe('USD');

        // Verify wallet persistence
        const reloadedWallet = await freshFinancial.getWalletByUserId(seekerId);
        expect(reloadedWallet).not.toBeNull();
        expect(reloadedWallet?.availableBalance).toBe(85.0);
        expect(reloadedWallet?.currency).toBe('USD');

        // Verify payout persistence
        const reloadedPayout = await freshFinancial.findPayoutById(payoutId);
        expect(reloadedPayout).not.toBeNull();
        expect([PayoutStatus.REQUESTED, PayoutStatus.PROCESSING]).toContain(reloadedPayout?.status);
        expect(reloadedPayout?.currency).toBe('USD');
      } finally {
        await restartClient.$disconnect();
      }
    });

    it('confirms no in-memory fallback is silently used when the database throws', async () => {
      const brokenClient = {
        user: {
          findUnique: async () => {
            throw new Error('Connection refused at 127.0.0.1:5432');
          },
        },
      } as unknown as PrismaClient;

      const brokenAuthRepo = new PrismaAuthRepository(brokenClient);

      await expect(brokenAuthRepo.findUserByEmail('test@test.edu')).rejects.toThrow(AppError);
      await expect(brokenAuthRepo.findUserByEmail('test@test.edu')).rejects.toMatchObject({
        statusCode: 503,
        code: 'DATABASE_UNAVAILABLE',
      });
    });

    afterAll(async () => {
      try {
        if (payoutId) {
          await prisma.payout.deleteMany({ where: { id: payoutId } });
        }
        if (taskId) {
          const journals = await prisma.journalEntry.findMany({
            where: { relatedTaskId: taskId },
            select: { id: true },
          });
          const journalIds = journals.map((j) => j.id);
          if (journalIds.length > 0) {
            await prisma.ledgerEntry.deleteMany({ where: { journalEntryId: { in: journalIds } } });
            await prisma.journalEntry.deleteMany({ where: { id: { in: journalIds } } });
          }
          await prisma.escrowHolding.deleteMany({ where: { taskId } });
          if (assignmentId) {
            await prisma.submissionAttachment.deleteMany({
              where: { submission: { assignmentId } },
            });
            await prisma.workSubmission.deleteMany({ where: { assignmentId } });
            await prisma.taskAssignment.deleteMany({ where: { id: assignmentId } });
          }
          await prisma.application.deleteMany({ where: { taskId } });
          await prisma.taskSkill.deleteMany({ where: { taskId } });
          await prisma.taskAttachment.deleteMany({ where: { taskId } });
          await prisma.task.deleteMany({ where: { id: taskId } });
        }
        const testUserIds = [providerId, seekerId].filter(Boolean);
        if (testUserIds.length > 0) {
          await prisma.refreshToken.deleteMany({ where: { userId: { in: testUserIds } } });
          await prisma.wallet.deleteMany({ where: { userId: { in: testUserIds } } });
          await prisma.userSkill.deleteMany({ where: { userId: { in: testUserIds } } });
          await prisma.userProfile.deleteMany({ where: { userId: { in: testUserIds } } });
          await prisma.userRole.deleteMany({ where: { userId: { in: testUserIds } } });
          await prisma.user.deleteMany({ where: { id: { in: testUserIds } } });
        }
      } catch {
        // Cleanup error intentionally suppressed to preserve test reporting
      }
    });
  });
});
