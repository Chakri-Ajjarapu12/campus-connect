import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { sendSuccess, sendCreated, sendPaginated, sendError } from '../src/utils/apiResponse';
import { requestId } from '../src/middleware/requestId';

describe('Standardized API Response Utilities (Prompt 6)', () => {
  const app = express();
  app.use(requestId);

  app.get('/test-success', (_req, res) => {
    sendSuccess(res, { item: 'sample' }, 'Item fetched successfully');
  });

  app.post('/test-created', (_req, res) => {
    sendCreated(res, { id: 'created-id-123' }, 'Item created successfully');
  });

  app.get('/test-paginated', (_req, res) => {
    sendPaginated(res, {
      items: [{ id: '1' }, { id: '2' }],
      total: 20,
      page: 1,
      limit: 2,
      totalPages: 10,
      hasNextPage: true,
      hasPrevPage: false,
    });
  });

  app.get('/test-error', (_req, res) => {
    sendError(res, 400, 'BAD_REQUEST', 'Validation failed', [
      { field: 'email', message: 'Invalid email address' },
    ]);
  });

  it('sendSuccess returns structured 200 response with message and meta', async () => {
    const response = await request(app).get('/test-success');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Item fetched successfully',
      data: { item: 'sample' },
      error: null,
    });
    expect(response.body.meta).toHaveProperty('requestId');
    expect(response.body.meta).toHaveProperty('timestamp');
  });

  it('sendCreated returns structured 201 response', async () => {
    const response = await request(app).post('/test-created');

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Item created successfully',
      data: { id: 'created-id-123' },
    });
  });

  it('sendPaginated returns structured paginated response with metadata', async () => {
    const response = await request(app).get('/test-paginated');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual([{ id: '1' }, { id: '2' }]);
    expect(response.body.meta).toMatchObject({
      page: 1,
      limit: 2,
      total: 20,
      totalPages: 10,
      hasNextPage: true,
      hasPrevPage: false,
    });
  });

  it('sendError returns structured error response with error code and details', async () => {
    const response = await request(app).get('/test-error');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      message: 'Validation failed',
      data: null,
      error: {
        code: 'BAD_REQUEST',
        message: 'Validation failed',
        details: [{ field: 'email', message: 'Invalid email address' }],
      },
    });
    expect(response.body.meta).toHaveProperty('requestId');
  });
});
