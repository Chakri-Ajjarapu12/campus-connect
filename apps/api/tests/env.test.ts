import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getEnv, resetEnvForTesting } from '../src/config/env';

describe('Environment Configuration Validation', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetEnvForTesting();
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) {
        delete process.env[key];
      }
    }
    Object.assign(process.env, originalEnv);
  });

  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) {
        delete process.env[key];
      }
    }
    Object.assign(process.env, originalEnv);
    resetEnvForTesting();
  });

  it('should validate and parse valid environment configuration', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
    process.env.JWT_ACCESS_SECRET = 'a_very_long_secret_for_access_token_testing';
    process.env.JWT_REFRESH_SECRET = 'a_very_long_secret_for_refresh_token_testing';
    process.env.API_PORT = '5001';

    const env = getEnv();
    expect(env.API_PORT).toBe(5001);
    expect(env.NODE_ENV).toBe('test');
    expect(env.MARKETPLACE_SCOPE_MODE).toBe('MULTI_CAMPUS');
  });

  it('should throw clear error when required variable is missing', () => {
    delete process.env.DATABASE_URL;

    expect(() => getEnv()).toThrow('[Configuration Error]');
  });
});
