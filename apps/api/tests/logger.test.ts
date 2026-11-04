import { describe, it, expect } from 'vitest';
import { redactSensitiveData } from '../src/utils/logger';

describe('Logger Sensitive Data Redaction Suite (Prompt 6)', () => {
  it('Redacts top-level sensitive fields', () => {
    const rawPayload = {
      username: 'student1',
      password: 'SuperSecretPassword123!',
      token: 'jwt.token.here',
      secret: 'stripe_sk_test_12345',
      authorization: 'Bearer secret_token',
      apiKey: 'key_live_abc123',
    };

    const redacted = redactSensitiveData(rawPayload);

    expect(redacted.username).toBe('student1');
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.token).toBe('[REDACTED]');
    expect(redacted.secret).toBe('[REDACTED]');
    expect(redacted.authorization).toBe('[REDACTED]');
    expect(redacted.apiKey).toBe('[REDACTED]');
  });

  it('Recursively redacts sensitive fields in nested objects and arrays', () => {
    const nestedPayload = {
      user: {
        id: 'user-1',
        credentials: {
          password: 'pass',
          refreshToken: 'refresh-token-value',
        },
      },
      paymentMethods: [
        { brand: 'visa', creditCard: '4111222233334444', cvv: '123' },
        { brand: 'mastercard', last4: '5555' },
      ],
    };

    const redacted = redactSensitiveData(nestedPayload);

    expect(redacted.user.id).toBe('user-1');
    expect(redacted.user.credentials.password).toBe('[REDACTED]');
    expect(redacted.user.credentials.refreshToken).toBe('[REDACTED]');
    expect(redacted.paymentMethods[0].creditCard).toBe('[REDACTED]');
    expect(redacted.paymentMethods[0].cvv).toBe('[REDACTED]');
    expect(redacted.paymentMethods[1].last4).toBe('5555');
  });

  it('Safely handles null, undefined, and non-object inputs', () => {
    expect(redactSensitiveData(null)).toBe(null);
    expect(redactSensitiveData(undefined)).toBe(undefined);
    expect(redactSensitiveData('simple string')).toBe('simple string');
    expect(redactSensitiveData(42)).toBe(42);
  });
});
