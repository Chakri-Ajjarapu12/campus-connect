import { Server } from 'http';
import { createApp } from './app';
import { getEnv } from './config/env';
import prisma from './config/db';
import { logger } from './utils/logger';

export function createHttpServer(portOverride?: number): Server {
  const env = getEnv();
  const app = createApp();
  const port = portOverride !== undefined ? portOverride : env.API_PORT;

  const server = app.listen(port, env.API_HOST, () => {
    logger.info(`CampusConnect API listening on ${env.API_HOST}:${port} [${env.NODE_ENV}]`);
    if (process.env.NODE_ENV !== 'test') {
      console.log(`
============================================================
  CampusConnect API Backend
  Status:      Running
  Environment: ${env.NODE_ENV}
  Host:        ${env.API_HOST}
  Port:        ${port}
  Base URL:    ${env.API_BASE_URL}
  Health:      ${env.API_BASE_URL}/health
  Readiness:   ${env.API_BASE_URL}/ready
============================================================
`);
    }
  });

  return server;
}

export async function stopServer(server: Server): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (!server.listening) {
      void prisma.$disconnect().then(() => resolve(), reject);
      return;
    }

    server.close(async (closeErr) => {
      try {
        await prisma.$disconnect();
        if (closeErr) {
          reject(closeErr);
        } else {
          resolve();
        }
      } catch (prismaErr) {
        reject(prismaErr);
      }
    });
  });
}

export function handleGracefulShutdown(server: Server): void {
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);

    const forceTimer = setTimeout(() => {
      logger.error('Graceful shutdown timed out after 10s, forcing exit');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    try {
      await stopServer(server);
      logger.info('HTTP server and database connections closed successfully');
      process.exit(0);
    } catch (err) {
      logger.error('Error encountered during graceful shutdown', { error: String(err) });
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

export function startServer(portOverride?: number): Server {
  const server = createHttpServer(portOverride);
  handleGracefulShutdown(server);
  return server;
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
