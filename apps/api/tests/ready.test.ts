import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { HealthController } from '../src/controllers/health.controller';
import { HealthService } from '../src/services/implementations/HealthService';
import { IHealthRepository } from '../src/repositories/contracts/IHealthRepository';
import { createApp } from '../src/app';

describe('Readiness Probe Suite (Prompt 6)', () => {
  it('GET /api/v1/ready on live app executes dependency check', async () => {
    const app = createApp();
    const response = await request(app).get('/api/v1/ready');

    // Should return either 200 (if local postgres is responding) or 503 (if unreachable)
    expect([200, 503]).toContain(response.status);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('dependencies');
    expect(response.body.data.dependencies).toHaveProperty('database');
    expect(['connected', 'disconnected', 'error']).toContain(
      response.body.data.dependencies.database.status,
    );
  });

  it('GET /ready root probe should map to readiness controller', async () => {
    const app = createApp();
    const response = await request(app).get('/ready');

    expect([200, 503]).toContain(response.status);
    expect(response.body).toHaveProperty('data');
  });

  it('Readiness returns 200 when database connection is operational', async () => {
    const mockRepo: IHealthRepository = {
      checkDatabaseConnection: async () => ({
        status: 'connected',
        responseTimeMs: 5,
        message: 'Database operational',
      }),
    };

    const service = new HealthService(mockRepo);
    const controller = new HealthController(service);

    const testApp = express();
    testApp.get('/test-ready', controller.getReadiness);

    const response = await request(testApp).get('/test-ready');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ready');
    expect(response.body.data.dependencies.database.status).toBe('connected');
    expect(response.body.data.dependencies.database.responseTimeMs).toBe(5);
  });

  it('Readiness returns 503 when database connection is unavailable without leaking credentials', async () => {
    const mockRepo: IHealthRepository = {
      checkDatabaseConnection: async () => ({
        status: 'disconnected',
        responseTimeMs: 25,
        message: 'Database connection unavailable',
      }),
    };

    const service = new HealthService(mockRepo);
    const controller = new HealthController(service);

    const testApp = express();
    testApp.get('/test-ready', controller.getReadiness);

    const response = await request(testApp).get('/test-ready');

    expect(response.status).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('DEPENDENCY_UNAVAILABLE');
    expect(response.body.data.status).toBe('not_ready');
    expect(response.body.data.dependencies.database.status).toBe('disconnected');
    // Ensure no connection strings or credentials leaked
    expect(JSON.stringify(response.body)).not.toContain('postgresql://');
    expect(JSON.stringify(response.body)).not.toContain('password');
  });
});
