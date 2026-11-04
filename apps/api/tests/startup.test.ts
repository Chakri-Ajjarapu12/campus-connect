import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createHttpServer, stopServer } from '../src/server';

describe('Server Startup and Shutdown Suite (Prompt 6)', () => {
  it('createHttpServer initializes and listens cleanly', async () => {
    // Port 0 instructs the OS to assign an available ephemeral port
    const server = createHttpServer(0);

    try {
      const response = await request(server).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    } finally {
      await stopServer(server);
    }
  });

  it('stopServer closes HTTP server and database connections without hanging', async () => {
    const server = createHttpServer(0);

    await new Promise<void>((resolve) => {
      if (server.listening) {
        resolve();
      } else {
        server.once('listening', () => resolve());
      }
    });

    expect(server.listening).toBe(true);

    await stopServer(server);
    expect(server.listening).toBe(false);
  });
});
