import { defineConfig } from 'vitest/config';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL:
        process.env.DATABASE_URL ||
        'postgresql://postgres:tiger@127.0.0.1:5432/campusconnect_dev?schema=public',
      JWT_ACCESS_SECRET: 'test_access_secret_minimum_16_characters',
      JWT_REFRESH_SECRET: 'test_refresh_secret_minimum_16_characters',
      API_PORT: '5000',
    },
  },
});
