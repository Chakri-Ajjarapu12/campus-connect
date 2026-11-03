import { createApp } from '../apps/api/src/app';
import { getEnv } from '../apps/api/src/config/env';

async function testHealthEndpoint() {
  const env = getEnv();
  const app = createApp();

  const server = app.listen(env.API_PORT, env.API_HOST);

  try {
    const url = `http://${env.API_HOST}:${env.API_PORT}/api/v1/health`;
    console.log(`Connecting to HTTP server at ${url}...`);

    const response = await fetch(url);
    const data = await response.json();

    console.log(`HTTP Status: ${response.status}`);
    console.log(`Response Body:`, JSON.stringify(data, null, 2));

    if (response.status !== 200 || !data.success || data.data?.status !== 'healthy') {
      throw new Error('Health check verification failed');
    }

    console.log('Health check verification succeeded!');
  } finally {
    server.close();
  }
}

testHealthEndpoint().catch((err) => {
  console.error(err);
  process.exit(1);
});
