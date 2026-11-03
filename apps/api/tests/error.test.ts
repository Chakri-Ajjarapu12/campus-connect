import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('Centralized Error Handling', () => {
  const app = createApp();

  it('GET /api/v1/non-existent-route should return structured 404 error', async () => {
    const response = await request(app).get('/api/v1/non-existent-route');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      data: null,
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint GET /api/v1/non-existent-route does not exist',
      },
    });
  });

  it('POST with malformed JSON body should return 400 error', async () => {
    const response = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"badJson": ');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error.code).toBe('MALFORMED_JSON');
  });
});
