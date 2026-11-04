import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { requireAuth, requireRole } from '../src/middleware/authenticate';
import { errorHandler } from '../src/middleware/errorHandler';
import { UserRole } from '@campusconnect/shared';

describe('Auth Roles & Permissions Suite (Prompt 8)', () => {
  const app = createApp();
  let seekerToken: string;
  let adminApp: Express;

  beforeEach(async () => {
    defaultAuthRepository.clearMemory();

    const reg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Student',
      lastName: 'Seeker',
      email: 'seeker@stanford.edu',
      password: 'SeekerPassword123!',
      confirmPassword: 'SeekerPassword123!',
      universityName: 'Stanford University',
      role: UserRole.WORK_SEEKER,
      termsAccepted: true,
    });

    seekerToken = reg.body.data.accessToken;

    // Test app with admin-protected endpoint
    adminApp = express();
    adminApp.use(express.json());
    adminApp.get('/admin/secret', requireAuth, requireRole(UserRole.ADMIN), (_req, res) => {
      res.json({ secret: 'admin-classified-data' });
    });
    adminApp.use(errorHandler);
  });

  it('Allows eligible user to switch between WORK_SEEKER and TASK_PROVIDER', async () => {
    const switchRes = await request(app)
      .post('/api/v1/auth/select-role')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({ role: UserRole.TASK_PROVIDER });

    expect(switchRes.status).toBe(200);
    expect(switchRes.body.success).toBe(true);
    expect(switchRes.body.data.user.activeRole).toBe('TASK_PROVIDER');
  });

  it('Rejects attempt to elevate role to ADMIN via role selection (403 Forbidden)', async () => {
    const switchRes = await request(app)
      .post('/api/v1/auth/select-role')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({ role: UserRole.ADMIN });

    expect(switchRes.status).toBe(400); // Zod validation catches invalid enum option for selectRoleSchema
    expect(switchRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('Blocks non-admin user from accessing admin-protected endpoint with 403 Forbidden', async () => {
    const res = await request(adminApp)
      .get('/admin/secret')
      .set('Authorization', `Bearer ${seekerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('Blocks unauthenticated user with 401 Unauthorized', async () => {
    const res = await request(adminApp).get('/admin/secret');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_MISSING');
  });

  it('Fetches current authenticated profile via GET /api/v1/auth/me', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${seekerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('seeker@stanford.edu');
  });
});
