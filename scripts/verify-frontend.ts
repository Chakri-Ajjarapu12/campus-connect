import { createServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testFrontendServer() {
  console.log('Starting Vite development server...');
  const server = await createServer({
    configFile: path.resolve(__dirname, '../apps/web/vite.config.ts'),
    root: path.resolve(__dirname, '../apps/web/'),
    server: {
      port: 5173,
    },
  });

  await server.listen();

  try {
    const url = 'http://localhost:5173/';
    console.log(`Connecting to Vite dev server at ${url}...`);

    const response = await fetch(url);
    const html = await response.text();

    console.log(`HTTP Status: ${response.status}`);
    console.log(`HTML bytes received: ${html.length}`);

    if (response.status !== 200 || !html.includes('CampusConnect')) {
      throw new Error('Frontend verification failed: HTML does not contain CampusConnect');
    }

    console.log('Frontend dev server verified successfully!');
  } finally {
    await server.close();
  }
}

testFrontendServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
