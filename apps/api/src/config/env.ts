import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env from apps/api directory and/or root directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'apps/api/.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PORT: z
    .string()
    .default('5000')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().min(1000).max(65535)),
  API_HOST: z.string().default('localhost'),
  API_BASE_URL: z.string().default('http://localhost:5000/api/v1'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRATION: z.string().default('15m'),
  JWT_REFRESH_EXPIRATION: z.string().default('7d'),
  MARKETPLACE_SCOPE_MODE: z
    .enum(['SINGLE_CAMPUS', 'MULTI_CAMPUS', 'OPEN_MARKETPLACE'])
    .default('MULTI_CAMPUS'),
  PAYMENT_GATEWAY_MODE: z.enum(['SIMULATED_LEDGER', 'STRIPE_CONNECT']).default('SIMULATED_LEDGER'),
  CHAT_SYSTEM_MODE: z.enum(['WEBSOCKET', 'POLLING_BOARD', 'EXTERNAL_CONTACT']).default('WEBSOCKET'),
});

export type EnvConfig = z.infer<typeof envSchema>;

let validatedEnv: EnvConfig;

export function getEnv(): EnvConfig {
  if (!validatedEnv) {
    const parseResult = envSchema.safeParse(process.env);
    if (!parseResult.success) {
      const errorMessages = parseResult.error.issues
        .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
        .join('\n');
      throw new Error(`[Configuration Error] Invalid environment variables:\n${errorMessages}`);
    }
    validatedEnv = parseResult.data;
  }
  return validatedEnv;
}

export function resetEnvForTesting(): void {
  // @ts-expect-error Reset for test isolation
  validatedEnv = undefined;
}
