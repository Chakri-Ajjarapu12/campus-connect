import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { defaultEmailService } from '../src/services/email/EmailService';
import { UserRole } from '@campusconnect/shared';

describe('Auth Registration Suite (Prompt 8)', () => {
  const app = createApp();

  beforeEach(() => {
    defaultAuthRepository.clearMemory();
    defaultEmailService.clearSentEmails();
  });

  it('Successfully registers a new Work Seeker with valid data and sets HTTP-only refresh cookie', async () => {
    const payload = {
      firstName: 'Maya',
      lastName: 'Lin',
      email: 'maya.lin@stanford.edu',
      password: 'StrongPassword123!',
      confirmPassword: 'StrongPassword123!',
      universityName: 'Stanford University',
      role: UserRole.WORK_SEEKER,
      termsAccepted: true,
    };

    const response = await request(app).post('/api/v1/auth/register').send(payload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user).toMatchObject({
      email: 'maya.lin@stanford.edu',
      firstName: 'Maya',
      lastName: 'Lin',
      roles: ['WORK_SEEKER'],
      activeRole: 'WORK_SEEKER',
      isEmailVerified: false,
    });
    expect(response.body.data.accessToken).toBeDefined();

    // Verify HTTP-only cookie
    const cookies = response.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toContain('refreshToken=');
    expect(cookies[0]).toContain('HttpOnly');

    // Verify verification email dispatched via adapter
    const sent = defaultEmailService.getSentEmails();
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('maya.lin@stanford.edu');
    expect(sent[0].type).toBe('VERIFICATION');
    expect(sent[0].link).toContain('/verify-email/');
  });

  it('Rejects duplicate email addresses with 409 Conflict', async () => {
    const payload = {
      firstName: 'Maya',
      lastName: 'Lin',
      email: 'duplicate@stanford.edu',
      password: 'StrongPassword123!',
      confirmPassword: 'StrongPassword123!',
      universityName: 'Stanford University',
      termsAccepted: true,
    };

    const res1 = await request(app).post('/api/v1/auth/register').send(payload);
    expect(res1.status).toBe(201);

    const res2 = await request(app).post('/api/v1/auth/register').send(payload);
    expect(res2.status).toBe(409);
    expect(res2.body.error.code).toBe('CONFLICT');
  });

  it('Rejects registration if confirmPassword does not match password', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Alex',
      lastName: 'Chen',
      email: 'alex.chen@berkeley.edu',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword123!',
      universityName: 'UC Berkeley',
      termsAccepted: true,
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('Rejects registration if terms are not accepted', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Alex',
      lastName: 'Chen',
      email: 'alex.noterms@berkeley.edu',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      universityName: 'UC Berkeley',
      termsAccepted: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('Prevents public registration with ADMIN privileges (403 Forbidden)', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Malicious',
      lastName: 'Actor',
      email: 'hacker@stanford.edu',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      universityName: 'Stanford University',
      role: UserRole.ADMIN,
      termsAccepted: true,
    });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });
});
