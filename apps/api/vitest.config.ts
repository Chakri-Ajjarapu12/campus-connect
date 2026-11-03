import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL:
        'postgresql://campusconnect:campusconnect_secret@localhost:5432/campusconnect_test_db',
      JWT_ACCESS_SECRET: 'test_access_secret_minimum_16_characters',
      JWT_REFRESH_SECRET: 'test_refresh_secret_minimum_16_characters',
      API_PORT: '5000',
    },
  },
});
