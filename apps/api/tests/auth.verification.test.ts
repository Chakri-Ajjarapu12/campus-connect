import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { defaultEmailService } from '../src/services/email/EmailService';

describe('Auth Email Verification Suite (Prompt 8)', () => {
  const app = createApp();

  beforeEach(async () => {
    defaultAuthRepository.clearMemory();
    defaultEmailService.clearSentEmails();

    await request(app).post('/api/v1/auth/register').send({
      firstName: 'Elena',
      lastName: 'Rostova',
      email: 'elena@cmu.edu',
      password: 'CMUPassword123!',
      confirmPassword: 'CMUPassword123!',
      universityName: 'Carnegie Mellon University',
      termsAccepted: true,
    });
  });

  it('Verifies email successfully with a valid token and marks account as ACTIVE & verified', async () => {
    const sent = defaultEmailService.getSentEmails();
    expect(sent).toHaveLength(1);
    const token = sent[0].token;

    const response = await request(app).post('/api/v1/auth/verify-email').send({ token });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain('verified');

    // Confirm user state is now verified & ACTIVE
    const user = await defaultAuthRepository.findUserByEmail('elena@cmu.edu');
    expect(user?.isEmailVerified).toBe(true);
    expect(user?.status).toBe('ACTIVE');
    expect(user?.emailVerificationToken).toBeNull();
  });

  it('Rejects invalid verification tokens with 400 Validation Error', async () => {
    const response = await request(app)
      .post('/api/v1/auth/verify-email')
      .send({ token: 'bogus_token_12345' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('Prevents token reuse after successful verification', async () => {
    const sent = defaultEmailService.getSentEmails();
    const token = sent[0].token;

    // First use: ok
    const res1 = await request(app).post('/api/v1/auth/verify-email').send({ token });
    expect(res1.status).toBe(200);

    // Second use: fails
    const res2 = await request(app).post('/api/v1/auth/verify-email').send({ token });
    expect(res2.status).toBe(400);
  });

  it('Supports resending verification email and returns generic success response', async () => {
    defaultEmailService.clearSentEmails();

    const response = await request(app)
      .post('/api/v1/auth/resend-verification')
      .send({ email: 'elena@cmu.edu' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const sent = defaultEmailService.getSentEmails();
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('elena@cmu.edu');
  });
});
