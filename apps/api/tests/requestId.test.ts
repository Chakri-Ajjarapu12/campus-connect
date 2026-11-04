import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('Request ID Middleware Suite (Prompt 6)', () => {
  const app = createApp();

  it('Generates a new UUIDv4 if no x-request-id is provided', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.headers['x-request-id']).toBeDefined();
    // Validate UUID format
    expect(response.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(response.body.meta.requestId).toBe(response.headers['x-request-id']);
  });

  it('Propagates a valid client-provided x-request-id', async () => {
    const customId = 'req-trace-client-12345';
    const response = await request(app).get('/api/v1/health').set('x-request-id', customId);

    expect(response.headers['x-request-id']).toBe(customId);
    expect(response.body.meta.requestId).toBe(customId);
  });

  it('Rejects invalid x-request-id (injection or illegal chars) and replaces with safe UUID', async () => {
    const invalidId = '<script>alert(1)</script>';
    const response = await request(app).get('/api/v1/health').set('x-request-id', invalidId);

    expect(response.headers['x-request-id']).not.toBe(invalidId);
    expect(response.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('Rejects excessively long x-request-id (> 64 characters)', async () => {
    const tooLongId = 'a'.repeat(65);
    const response = await request(app).get('/api/v1/health').set('x-request-id', tooLongId);

    expect(response.headers['x-request-id']).not.toBe(tooLongId);
    expect(response.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });
});
