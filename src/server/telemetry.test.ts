import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import fs from 'fs';
import { telemetryRoutes, getClientErrorLogPath } from './routes/telemetry';

describe('Telemetry Server Route Gauntlet', () => {
  const logFile = getClientErrorLogPath();

  beforeEach(() => {
    if (fs.existsSync(logFile)) {
      fs.unlinkSync(logFile);
    }
  });

  it('receives POST /api/telemetry/error and appends to client_errors.log', async () => {
    const server = Fastify();
    await server.register(telemetryRoutes);

    const res = await server.inject({
      method: 'POST',
      url: '/api/telemetry/error',
      payload: {
        error: 'Cannot read property map of undefined',
        stack: 'Error: Cannot read property...',
        user: 'alpha_tester1@tagaze.internal',
        character: '艾爾文',
        activeTab: 'action'
      }
    });

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).success).toBe(true);

    expect(fs.existsSync(logFile)).toBe(true);
    const content = fs.readFileSync(logFile, 'utf8');
    expect(content).toContain('Cannot read property map of undefined');
    expect(content).toContain('alpha_tester1@tagaze.internal');
  });
});
