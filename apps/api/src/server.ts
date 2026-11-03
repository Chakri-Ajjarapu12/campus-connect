import { createApp } from './app';
import { getEnv } from './config/env';

function startServer(): void {
  try {
    const env = getEnv();
    const app = createApp();

    const server = app.listen(env.API_PORT, env.API_HOST, () => {
      console.log(`
============================================================
  CampusConnect API Backend
  Status:      Running
  Environment: ${env.NODE_ENV}
  Host:        ${env.API_HOST}
  Port:        ${env.API_PORT}
  Base URL:    ${env.API_BASE_URL}
  Health:      ${env.API_BASE_URL}/health
============================================================
`);
    });

    // Graceful Shutdown
    const shutdown = (signal: string) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });

      // Force close after 10s if connections linger
      setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
