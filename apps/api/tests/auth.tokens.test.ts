import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { defaultAuthRepository } from '../src/repositories/implementations/PrismaAuthRepository';
import { verifyAccessToken } from '../src/utils/crypto';

describe('Auth Tokens & Session Management Suite (Prompt 8)', () => {
  const app = createApp();
  let validCookie: string[];

  beforeEach(async () => {
    defaultAuthRepository.clearMemory();

    const reg = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Liam',
      lastName: 'Smith',
      email: 'liam@ox.ac.uk',
      password: 'OxfordPassword123!',
      confirmPassword: 'OxfordPassword123!',
      universityName: 'University of Oxford',
      termsAccepted: true,
    });

    validCookie = reg.headers['set-cookie'];
  });

  it('Rotates refresh token successfully when valid refresh cookie is sent', async () => {
    const refreshRes = await request(app).post('/api/v1/auth/refresh').set('Cookie', validCookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.success).toBe(true);
    expect(refreshRes.body.data.accessToken).toBeDefined();

    const newCookies = refreshRes.headers['set-cookie'];
    expect(newCookies).toBeDefined();
    expect(newCookies[0]).toContain('refreshToken=');

    // Verify access token payload
    const decoded = verifyAccessToken(refreshRes.body.data.accessToken);
    expect(decoded.email).toBe('liam@ox.ac.uk');
  });

  it('Detects refresh token reuse and revokes the token family (401 Unauthorized)', async () => {
    // First refresh: valid
    const firstRefresh = await request(app).post('/api/v1/auth/refresh').set('Cookie', validCookie);

    expect(firstRefresh.status).toBe(200);

    // Second refresh using the ALREADY-ROTATED (old) token: should trigger revocation!
    const reusedRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', validCookie);

    expect(reusedRefresh.status).toBe(401);
    expect(reusedRefresh.body.error.code).toBe('TOKEN_REVOKED');
  });

  it('Rejects refresh requests when no cookie or token is provided', async () => {
    const response = await request(app).post('/api/v1/auth/refresh');
    expect(response.status).toBe(401);
  });
});
