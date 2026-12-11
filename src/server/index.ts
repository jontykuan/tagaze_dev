import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import { authRoutes } from './routes/auth';
import { forumRoutes } from './routes/forum';
import { chatRoutes } from './routes/chat';
import { characterRoutes } from './routes/character';
import { missionRoutes } from './routes/mission';
import { gameDataRoutes } from './routes/gameData';
import { agentAuthRoutes } from './routes/agentAuth';
import { mcpRoutes } from './mcp/mcpRoute';
import { docsRoutes } from './routes/docs';
import { wsRoutes, broadcastToMissionRoom } from './ws/hub';
import { TickScheduler } from './engine/tickScheduler';
import { telemetryRoutes } from './routes/telemetry';
import { socialRoutes } from './routes/social';
import { APP_VERSION, DATA_SCHEMA_VERSION, evaluateVersionCompatibility } from '../domain/config/versionConfig';

let isDraining = false;
export const setDraining = (val: boolean) => { isDraining = val; };
export const getDraining = () => isDraining;

const server = Fastify({ logger: false });

// Global CORS Hook for Web and Cloudflare Tunnel
server.addHook('onRequest', async (request, reply) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-stir-token, X-Client-Version, X-Data-Version');
  reply.header('Access-Control-Expose-Headers', 'X-Data-Update-Notice');
  if (request.method === 'OPTIONS') {
    reply.status(200).send();
    return;
  }
  if (isDraining && request.url.startsWith('/api') && !request.url.startsWith('/api/health')) {
    reply.status(503).send({ error: 'SERVICE_DRAINING' });
    return;
  }
  if (request.url.startsWith('/api') && !request.url.startsWith('/api/version')) {
    const comp = evaluateVersionCompatibility(
      request.headers['x-client-version'] as string | undefined,
      request.headers['x-data-version'] as string | undefined
    );
    if (comp.status === 'HARD_UPDATE') {
      reply.status(426).send({ error: 'UPGRADE_REQUIRED', requiredVersion: comp.requiredVersion });
      return;
    }
    if (comp.status === 'SOFT_UPDATE') {
      reply.header('X-Data-Update-Notice', comp.notice || 'DATA_OUTDATED');
    }
  }
});

// Register WebSocket plugin
server.register(fastifyWebsocket);

// Register Auth, AgentAuth, MCP Server, Docs, Forum, Chat, Character, Mission, Game Data & WebSocket Routes
server.register(authRoutes);
server.register(agentAuthRoutes);
server.register(mcpRoutes);
server.register(docsRoutes);
server.register(forumRoutes);
server.register(chatRoutes);
server.register(characterRoutes);
server.register(missionRoutes);
server.register(gameDataRoutes);
server.register(wsRoutes);
server.register(telemetryRoutes);
server.register(socialRoutes);

// [STEP6] TickScheduler 原本以動態 require('../ws/hub') 抓廣播函式，
// 改為啟動時注入：Fastify 版 tick 完成後仍向委託房間廣播 TICK_UPDATE。
TickScheduler.setTickBroadcaster((missionId, payload) => {
  broadcastToMissionRoom(missionId, payload);
});

// Health check endpoint
server.get('/api/health', async () => {
  return {
    status: isDraining ? 'draining' : 'ok',
    game: 'TAGAZE',
    version: APP_VERSION,
    dataVersion: DATA_SCHEMA_VERSION,
    timestamp: new Date().toISOString()
  };
});

// Version handshake endpoint
server.get('/api/version', async () => {
  return {
    appVersion: APP_VERSION,
    dataVersion: DATA_SCHEMA_VERSION,
    status: 'ok'
  };
});

// Domain Act 0-9 Story status endpoint
server.get('/api/story/status', async () => {
  return {
    act: 1,
    location: '聖都醫務室',
    npc: ['希魯魯', '貝加', '巴尼']
  };
});

// Single-Port SPA & Web Asset Serving (Enables Cloudflare Quick Tunnel)
const path = require('path');
const fs = require('fs');

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

const DIST_DIR = path.resolve(__dirname, '../../dist');
const BBS_HTML_PATH = path.resolve(__dirname, 'web/bbs.html');

const serveBbsHandler = async (_request: any, reply: any) => {
  if (fs.existsSync(BBS_HTML_PATH)) {
    reply.header('Content-Type', 'text/html; charset=utf-8');
    return reply.send(fs.createReadStream(BBS_HTML_PATH));
  }
  reply.status(404).send({ error: 'BBS HTML file not found' });
};

server.get('/bbs', serveBbsHandler);
server.get('/forum', serveBbsHandler);

server.setNotFoundHandler(async (request, reply) => {
  // API requests must NEVER return SPA HTML fallback
  if (request.url.startsWith('/api') || request.url.startsWith('/mcp')) {
    reply.status(404).header('Content-Type', 'application/json').send({
      statusCode: 404,
      error: 'NOT_FOUND',
      message: `Route ${request.method} ${request.url} not found.`,
      availableEndpoints: [
        '/api/game/facilities',
        '/api/game/commissions',
        '/api/game/races',
        '/api/game/origins',
        '/api/forum/boards',
        '/api/chat/messages'
      ]
    });
    return;
  }

  if (request.method !== 'GET') {
    reply.status(404).send({ error: 'Not Found' });
    return;
  }

  let reqPath = decodeURIComponent(request.url.split('?')[0]);
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  let filePath = path.join(DIST_DIR, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const stream = fs.createReadStream(filePath);
    reply.header('Content-Type', contentType);
    return reply.send(stream);
  }

  reply.status(404).send({ error: 'Static file not found' });
});

export const gracefulShutdown = async () => {
  setDraining(true);
  await server.close();
};

export const startServer = async (port: number = 3000) => {
  try {
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`[TAGAZE Server] Fastify Server running at http://localhost:${port}`);
    return server;
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// If run directly
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  startServer(port);
}

export { server };
