import { FastifyPluginAsync } from 'fastify';
import fs from 'fs';
import path from 'path';

const logDir = path.join(process.cwd(), 'data', 'logs');
const logFile = path.join(logDir, 'client_errors.log');

export function getClientErrorLogPath(): string {
  return logFile;
}

export const telemetryRoutes: FastifyPluginAsync = async (server) => {
  server.post('/api/telemetry/error', async (request, reply) => {
    try {
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      const timestamp = new Date().toISOString();
      const payload = request.body || {};
      const entry = { timestamp, ...((payload as object) || {}) };
      fs.appendFileSync(logFile, JSON.stringify(entry) + '\n', 'utf8');
      return reply.send({ success: true });
    } catch (err) {
      server.log.error(err, '[Telemetry] Error logging client exception');
      return reply.status(500).send({ success: false });
    }
  });
};
