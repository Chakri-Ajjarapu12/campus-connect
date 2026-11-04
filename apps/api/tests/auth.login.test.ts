import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { UserRole } from '@campusconnect/shared';

describe('Auth Login & Logout Suite (Prompt 8)', () => {
  const app = createApp();

  beforeEach(async () => {
    defaultAuthRepository.clearMemory();

    // Seed test user
    await request(app).post('/api/v1/auth/register').send({
      firstName: 'Jordan',
      lastName: 'Taylor',
      email: 'jordan@mit.edu',
      password: 'SecurePassword123!',
      confirmPassword: 'SecurePassword123!',
      universityName: 'MIT',
      role: UserRole.TASK_PROVIDER,
      termsAccepted: true,
    });
  });

  it('Logs in successfully with correct credentials and returns access token + sets refresh cookie', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@mit.edu',
      password: 'SecurePassword123!',
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe('jordan@mit.edu');
    expect(response.body.data.user.roles).toContain('TASK_PROVIDER');
    expect(response.body.data.accessToken).toBeDefined();

    const cookies = response.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toContain('refreshToken=');
    expect(cookies[0]).toContain('HttpOnly');
  });

  it('Fails login with invalid password (401 Unauthorized)', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@mit.edu',
      password: 'WrongPassword!',
    });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('Fails login with nonexistent email (401 Unauthorized without disclosing user existence)', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'ghost@mit.edu',
      password: 'SecurePassword123!',
    });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('Logs out cleanly and clears refresh token cookie', async () => {
    // 1. Login to get cookies
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'jordan@mit.edu',
      password: 'SecurePassword123!',
    });

    const cookie = loginRes.headers['set-cookie'];

    // 2. Logout
    const logoutRes = await request(app).post('/api/v1/auth/logout').set('Cookie', cookie);

    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data.loggedOut).toBe(true);

    const logoutCookie = logoutRes.headers['set-cookie'];
    expect(logoutCookie[0]).toContain('refreshToken=;');
  });
});
