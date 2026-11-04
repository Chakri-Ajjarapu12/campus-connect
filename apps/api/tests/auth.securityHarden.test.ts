import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import {
  defaultAuthRepository,
  resolveAuthRepository,
  PrismaAuthRepository,
  InMemoryAuthRepository,
} from '../src/repositories';
import { DevelopmentEmailAdapter } from '../src/services/email/EmailService';
import { logger } from '../src/utils/logger';
import { PrismaClient } from '@prisma/client';
import { hashPassword, generateSecureToken, hashToken } from '../src/utils/crypto';
import { UserRole } from '@campusconnect/shared';

describe('Auth Security Hardening Suite (Prompt 8 Corrections)', () => {
  const app = createApp();

  beforeEach(() => {
    defaultAuthRepository.clearMemory();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. In-Memory Database Fallback Removal & Safe Failure', () => {
    it('In production, resolveAuthRepository returns PrismaAuthRepository and never in-memory', () => {
      const originalEnv = process.env.NODE_ENV;
      const originalAllowInMemory = process.env.ALLOW_IN_MEMORY_AUTH;

      try {
        process.env.NODE_ENV = 'production';
        process.env.ALLOW_IN_MEMORY_AUTH = 'true'; // Should be strictly ignored in production

        const repo = resolveAuthRepository();
        expect(repo).toBeInstanceOf(PrismaAuthRepository);
        expect(repo).not.toBeInstanceOf(InMemoryAuthRepository);
      } finally {
        process.env.NODE_ENV = originalEnv;
        process.env.ALLOW_IN_MEMORY_AUTH = originalAllowInMemory;
      }
    });

    it('PrismaAuthRepository fails safely with 503 DATABASE_UNAVAILABLE when PostgreSQL is unreachable and does not fall back', async () => {
      const mockPrisma = {
        user: {
          findUnique: vi
            .fn()
            .mockRejectedValue(new Error('Connection to database refused on port 5432')),
        },
      } as unknown as PrismaClient;

      const prismaRepo = new PrismaAuthRepository(mockPrisma);

      await expect(prismaRepo.findUserByEmail('test@fail.edu')).rejects.toThrowError(
        'Database service is temporarily unavailable. Please try again later.',
      );
    });
  });

  describe('2. Strict Origin Validation & CSRF Protection on Cookie Endpoints', () => {
    it('Rejects POST /api/v1/auth/refresh when origin is untrusted (403 Forbidden)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Origin', 'https://malicious-phishing-attacker.com')
        .send();

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(['CSRF_ORIGIN_DENIED', 'CORS_FORBIDDEN']).toContain(response.body.error.code);
    });

    it('Rejects POST /api/v1/auth/logout when referer is untrusted (403 Forbidden)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Referer', 'https://attacker.evil.org/steal-session')
        .send();

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CSRF_ORIGIN_DENIED');
    });

    it('Permits POST /api/v1/auth/refresh from allowed origin', async () => {
      // Allowed client origin: http://localhost:5173
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Origin', 'http://localhost:5173')
        .send();

      // Should pass CSRF origin check (fails on missing refresh token instead of 403 CSRF origin denied)
      expect(response.status).toBe(401);
      expect(response.body.error.code).not.toBe('CSRF_ORIGIN_DENIED');
    });
  });

  describe('3. Production Email Logging Protections', () => {
    it('Never logs complete links or raw tokens in production environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      const loggerSpy = vi.spyOn(logger, 'info');

      try {
        process.env.NODE_ENV = 'production';
        const emailAdapter = new DevelopmentEmailAdapter();

        const rawToken = 'super_secret_raw_verification_token_999';
        await emailAdapter.sendVerificationEmail('student@stanford.edu', rawToken);

        expect(loggerSpy).toHaveBeenCalled();
        const loggedCall = loggerSpy.mock.calls[0];
        const logMessage = loggedCall[0] as string;

        // Ensure token and full link are absent from log message
        expect(logMessage).not.toContain(rawToken);
        expect(logMessage).not.toContain('/verify-email/');
        expect(logMessage).toContain('Verification email queued for student@stanford.edu');
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });

    it('Never logs password reset tokens in production environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      const loggerSpy = vi.spyOn(logger, 'info');

      try {
        process.env.NODE_ENV = 'production';
        const emailAdapter = new DevelopmentEmailAdapter();

        const rawResetToken = 'secret_password_reset_token_888';
        await emailAdapter.sendPasswordResetEmail('student@stanford.edu', rawResetToken);

        expect(loggerSpy).toHaveBeenCalled();
        const loggedCall = loggerSpy.mock.calls[0];
        const logMessage = loggedCall[0] as string;

        expect(logMessage).not.toContain(rawResetToken);
        expect(logMessage).not.toContain('/reset-password/');
        expect(logMessage).toContain('Password reset email queued for student@stanford.edu');
      } finally {
        process.env.NODE_ENV = originalEnv;
      }
    });
  });

  describe('4. Suspended and Deactivated Account Verification Protection', () => {
    it('Verifying email does NOT reactivate a SUSPENDED user account', async () => {
      // 1. Create a user and mark them as SUSPENDED
      const passwordHash = await hashPassword('SuspendedPass123!');
      const user = await defaultAuthRepository.createUser({
        email: 'suspended.user@stanford.edu',
        passwordHash,
        firstName: 'Suspended',
        lastName: 'Account',
        universityName: 'Stanford University',
        initialRole: UserRole.WORK_SEEKER,
      });

      // Manually set account status to SUSPENDED
      user.status = 'SUSPENDED';

      // 2. Issue a verification token
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      await defaultAuthRepository.setEmailVerificationToken(user.id, tokenHash);

      // 3. User attempts to verify email
      const verifyRes = await request(app)
        .post('/api/v1/auth/verify-email')
        .send({ token: rawToken });

      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.message).toContain('suspended');

      // 4. Verify account status remains SUSPENDED
      const updatedUser = await defaultAuthRepository.findUserById(user.id);
      expect(updatedUser?.isEmailVerified).toBe(true);
      expect(updatedUser?.status).toBe('SUSPENDED'); // Must NOT be ACTIVE

      // 5. Subsequent login attempt must still be blocked as SUSPENDED
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'suspended.user@stanford.edu',
        password: 'SuspendedPass123!',
      });

      expect(loginRes.status).toBe(403);
      expect(loginRes.body.error.message).toContain('suspended');
    });

    it('Verifying email does NOT reactivate a DEACTIVATED user account', async () => {
      const passwordHash = await hashPassword('DeactivatedPass123!');
      const user = await defaultAuthRepository.createUser({
        email: 'deactivated.user@stanford.edu',
        passwordHash,
        firstName: 'Deactivated',
        lastName: 'Account',
        universityName: 'Stanford University',
        initialRole: UserRole.WORK_SEEKER,
      });

      user.status = 'DEACTIVATED';

      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      await defaultAuthRepository.setEmailVerificationToken(user.id, tokenHash);

      const verifyRes = await request(app)
        .post('/api/v1/auth/verify-email')
        .send({ token: rawToken });

      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.message).toContain('deactivated');

      const updatedUser = await defaultAuthRepository.findUserById(user.id);
      expect(updatedUser?.isEmailVerified).toBe(true);
      expect(updatedUser?.status).toBe('DEACTIVATED'); // Must NOT be ACTIVE

      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'deactivated.user@stanford.edu',
        password: 'DeactivatedPass123!',
      });

      expect(loginRes.status).toBe(403);
      expect(loginRes.body.error.message).toContain('deactivated');
    });
  });
});
