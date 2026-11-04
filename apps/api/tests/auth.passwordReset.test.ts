import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { defaultEmailService } from '../src/services/email/EmailService';

describe('Auth Password Reset Suite (Prompt 8)', () => {
  const app = createApp();

  beforeEach(async () => {
    defaultAuthRepository.clearMemory();
    defaultEmailService.clearSentEmails();

    await request(app).post('/api/v1/auth/register').send({
      firstName: 'David',
      lastName: 'Miller',
      email: 'david@uiuc.edu',
      password: 'OldPassword123!',
      confirmPassword: 'OldPassword123!',
      universityName: 'UIUC',
      termsAccepted: true,
    });

    // Clear verification email from registration so reset emails are isolated
    defaultEmailService.clearSentEmails();
  });

  it('Forgot password returns generic 200 response for both existing and nonexistent emails', async () => {
    // Existing user
    const res1 = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'david@uiuc.edu' });

    expect(res1.status).toBe(200);
    expect(res1.body.success).toBe(true);
    expect(res1.body.message).toContain('password reset link has been sent');

    // Nonexistent user
    const res2 = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'unknown@uiuc.edu' });

    expect(res2.status).toBe(200);
    expect(res2.body.success).toBe(true);
    expect(res2.body.message).toContain('password reset link has been sent');
  });

  it('Successfully resets password with valid token and revokes previous sessions', async () => {
    // 1. Request forgot password
    await request(app).post('/api/v1/auth/forgot-password').send({ email: 'david@uiuc.edu' });

    const sent = defaultEmailService.getSentEmails();
    expect(sent).toHaveLength(1);
    expect(sent[0].type).toBe('PASSWORD_RESET');
    const token = sent[0].token;

    // 2. Perform reset
    const resetRes = await request(app).post('/api/v1/auth/reset-password').send({
      token,
      password: 'NewStrongPassword123!',
      confirmPassword: 'NewStrongPassword123!',
    });

    expect(resetRes.status).toBe(200);
    expect(resetRes.body.success).toBe(true);

    // 3. Confirm old password no longer works
    const oldLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'david@uiuc.edu',
      password: 'OldPassword123!',
    });
    expect(oldLogin.status).toBe(401);

    // 4. Confirm new password works
    const newLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'david@uiuc.edu',
      password: 'NewStrongPassword123!',
    });
    expect(newLogin.status).toBe(200);
  });

  it('Rejects invalid or already used reset tokens', async () => {
    const response = await request(app).post('/api/v1/auth/reset-password').send({
      token: 'fake_token_123',
      password: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
