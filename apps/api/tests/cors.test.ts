import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createCorsMiddleware } from '../src/middleware/security';
import { errorHandler } from '../src/middleware/errorHandler';

describe('CORS Security Configuration (Prompt 6)', () => {
  const originalCors = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = 'http://localhost:5173,https://campusconnect.edu';

  const app = express();
  app.use(createCorsMiddleware());
  app.get('/test-cors', (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);

  it('Allows requests from whitelisted origin and includes CORS headers', async () => {
    const response = await request(app).get('/test-cors').set('Origin', 'http://localhost:5173');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

  it('Allows requests without origin (curl, mobile apps, direct HTTP)', async () => {
    const response = await request(app).get('/test-cors');
    expect(response.status).toBe(200);
  });

  it('Blocks requests from unauthorized origin with 403 CORS_FORBIDDEN', async () => {
    const response = await request(app)
      .get('/test-cors')
      .set('Origin', 'http://malicious-site.example.com');

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('CORS_FORBIDDEN');
    expect(response.body.message).toContain('not allowed by CORS policy');
  });

  process.env.CORS_ORIGIN = originalCors;
});
