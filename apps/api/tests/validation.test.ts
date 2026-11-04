import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validateRequest } from '../src/middleware/validateRequest';
import { errorHandler } from '../src/middleware/errorHandler';

describe('Zod Validation Middleware Suite (Prompt 6)', () => {
  const app = express();
  app.use(express.json());

  const userSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    age: z.number().min(18, 'Must be at least 18 years old'),
  });

  const querySchema = z.object({
    page: z
      .string()
      .regex(/^\d+$/, 'Page must be a valid integer')
      .transform((val) => parseInt(val, 10)),
  });

  const paramSchema = z.object({
    id: z.string().uuid('Invalid UUID format'),
  });

  app.post('/test-body', validateRequest({ body: userSchema }), (req, res) => {
    res.status(200).json({ success: true, user: req.body });
  });

  app.get('/test-query', validateRequest({ query: querySchema }), (req, res) => {
    res.status(200).json({ success: true, query: req.query });
  });

  app.get('/test-params/:id', validateRequest({ params: paramSchema }), (req, res) => {
    res.status(200).json({ success: true, id: req.params.id });
  });

  app.use(errorHandler);

  it('Passes valid request body and transforms/preserves types', async () => {
    const response = await request(app).post('/test-body').send({ name: 'Alice', age: 21 });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user).toEqual({ name: 'Alice', age: 21 });
  });

  it('Rejects invalid request body with 400 and structured validation details', async () => {
    const response = await request(app).post('/test-body').send({ name: 'A', age: 15 });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toHaveLength(2);
    expect(response.body.error.details[0].field).toBe('body.name');
    expect(response.body.error.details[1].field).toBe('body.age');
  });

  it('Validates query parameters properly', async () => {
    const validRes = await request(app).get('/test-query?page=3');
    expect(validRes.status).toBe(200);
    expect(validRes.body.query.page).toBe(3);

    const invalidRes = await request(app).get('/test-query?page=invalid');
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidRes.body.error.details[0].field).toBe('query.page');
  });

  it('Validates URL path parameters properly', async () => {
    const validUuid = '123e4567-e89b-12d3-a456-426614174000';
    const validRes = await request(app).get(`/test-params/${validUuid}`);
    expect(validRes.status).toBe(200);
    expect(validRes.body.id).toBe(validUuid);

    const invalidRes = await request(app).get('/test-params/not-a-uuid');
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidRes.body.error.details[0].field).toBe('params.id');
  });
});
