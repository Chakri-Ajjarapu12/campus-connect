import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('Health Check Endpoint', () => {
  const app = createApp();

  it('GET /api/v1/health should return status 200 and healthy payload', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toMatchObject({
      status: 'healthy',
      application: 'CampusConnect API',
      version: '1.0.0',
    });
    expect(response.body.data).toHaveProperty('timestamp');
    expect(response.body.data).toHaveProperty('uptimeSeconds');
    expect(typeof response.body.data.uptimeSeconds).toBe('number');
  });

  it('Response headers should include security and correlation headers', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.headers).toHaveProperty('x-request-id');
    expect(response.headers).toHaveProperty('x-content-type-options', 'nosniff');
  });
});
