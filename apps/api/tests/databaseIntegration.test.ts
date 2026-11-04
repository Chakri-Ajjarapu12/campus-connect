import { describe, it, expect } from 'vitest';
import net from 'net';
import fs from 'fs';
import path from 'path';
import { prisma } from '../src/config/db';
import { PrismaHealthRepository } from '../src/repositories/implementations/PrismaHealthRepository';
import { HealthService } from '../src/services/implementations/HealthService';
import { HealthController } from '../src/controllers/health.controller';
import express from 'express';
import request from 'supertest';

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

    it('verifies that both authoritative migration directories exist', () => {
      expect(fs.existsSync(migrationsDir)).toBe(true);
      const subdirs = fs.readdirSync(migrationsDir);

      expect(subdirs.some((d) => d.includes('init_campusconnect_schema'))).toBe(true);
      expect(subdirs.some((d) => d.includes('add_database_check_constraints'))).toBe(true);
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
});
