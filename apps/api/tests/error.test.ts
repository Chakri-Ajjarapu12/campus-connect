import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import { createApp } from '../src/app';
import { errorHandler } from '../src/middleware/errorHandler';
import { requestId } from '../src/middleware/requestId';

describe('Centralized Error Handling (Prompt 6)', () => {
  const app = createApp();

  it('GET /api/v1/non-existent-route should return standardized 404 error with correlation ID', async () => {
    const response = await request(app).get('/api/v1/non-existent-route');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      message: 'Endpoint GET /api/v1/non-existent-route does not exist',
      data: null,
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint GET /api/v1/non-existent-route does not exist',
      },
    });
    expect(response.body.meta).toHaveProperty('requestId');
    expect(response.body.meta).toHaveProperty('timestamp');
  });

  it('POST with malformed JSON body should return 400 MALFORMED_JSON', async () => {
    const response = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"badJson": ');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error.code).toBe('MALFORMED_JSON');
    expect(response.body.meta).toHaveProperty('requestId');
  });

  it('Unhandled error should return standardized 500 without leaking stack traces', async () => {
    // Create an isolated app with an endpoint that throws an unhandled error
    const testApp: Express = express();
    testApp.use(requestId);
    testApp.get('/test-500', () => {
      throw new Error('Database password is supersecret_dont_leak');
    });
    testApp.use(errorHandler);

    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const response = await request(testApp).get('/test-500');

    process.env.NODE_ENV = originalNodeEnv;

    expect(response.status).toBe(500);
    expect(response.body).toMatchObject({
      success: false,
      message: 'An unexpected internal server error occurred',
      data: null,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
      },
    });
    // Ensure stack trace and sensitive message are NOT leaked in response
    expect(response.body.error).not.toHaveProperty('stack');
    expect(JSON.stringify(response.body)).not.toContain('supersecret_dont_leak');
  });
});
