import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createRateLimiter } from '../src/middleware/rateLimiter';

describe('Rate Limiting Suite (Prompt 6)', () => {
  it('Allows requests within limits and returns standard headers', async () => {
    const testLimiter = createRateLimiter({
      windowMs: 60 * 1000,
      max: 5,
      skipInTest: false,
    });

    const app = express();
    app.use(testLimiter);
    app.get('/test-rate', (_req, res) => res.json({ success: true }));

    const res1 = await request(app).get('/test-rate');
    expect(res1.status).toBe(200);
    expect(res1.headers).toHaveProperty('ratelimit-limit');
    expect(res1.headers).toHaveProperty('ratelimit-remaining');
  });

  it('Blocks requests exceeding the limit with 429 TOO_MANY_REQUESTS', async () => {
    const testLimiter = createRateLimiter({
      windowMs: 60 * 1000,
      max: 2,
      skipInTest: false,
    });

    const app = express();
    app.use(testLimiter);
    app.get('/test-rate-limit', (_req, res) => res.json({ success: true }));

    // Request 1: OK
    const res1 = await request(app).get('/test-rate-limit');
    expect(res1.status).toBe(200);

    // Request 2: OK
    const res2 = await request(app).get('/test-rate-limit');
    expect(res2.status).toBe(200);

    // Request 3: Blocked (429)
    const res3 = await request(app).get('/test-rate-limit');
    expect(res3.status).toBe(429);
    expect(res3.body).toMatchObject({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
      },
    });
  });
});
