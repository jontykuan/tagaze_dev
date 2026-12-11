import { APP_VERSION, DATA_SCHEMA_VERSION, evaluateVersionCompatibility } from './domain/config/versionConfig';
import { ALL_MCP_TOOL_SCHEMAS } from './server/mcp/types';

// Step 1 scaffolding: only the three static endpoints (health / version / docs).
// Step 2 added Static Assets routing: /api/* and /mcp keep the JSON handlers
// below (never SPA HTML); every other GET goes to the assets binding, with an
// explicit index.html fallback. No D1 access, no secrets, no Durable Objects
// (step 6), no Cron trigger (step 7). Routing is hand-written, zero dependencies.
//
// Fidelity notes vs src/server/index.ts (Fastify):
// - CORS headers are set on every response, including OPTIONS, 404s and assets.
// - OPTIONS returns 200 with an empty body before any other check.
// - The version check applies to every /api path except /api/version, so
//   /api/health and /api/docs are also gated (HARD_UPDATE -> 426, SOFT_UPDATE
//   -> X-Data-Update-Notice response header).
// - There is no draining state in Workers (no resident process to drain), so
//   /api/health always reports status "ok".
// - Unknown /api and /mcp paths return the same 404 JSON shape as Fastify's
//   setNotFoundHandler; all other non-GET paths return a plain 404 JSON.
// - /bbs and /forum both serve the bbs.html asset (copied into dist/ by the
//   build:web copy step), matching Fastify's serveBbsHandler for both paths.
// - wrangler.toml also sets not_found_handling = "single-page-application",
//   so the assets binding itself falls back to index.html; the manual fallback
//   in serveSpaAsset below is a second layer for the same behaviour.

export interface Env {
  // D1 binding declared in wrangler.toml. Step 1 never queries it.
  DB: unknown;
  // Static Assets binding declared in wrangler.toml [assets]. Structural type
  // so no @cloudflare/workers-types dependency is needed.
  ASSETS: {
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  };
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-stir-token, X-Client-Version, X-Data-Version',
  'Access-Control-Expose-Headers': 'X-Data-Update-Notice'
};

const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';

const AVAILABLE_ENDPOINTS = [
  '/api/game/facilities',
  '/api/game/commissions',
  '/api/game/races',
  '/api/game/origins',
  '/api/forum/boards',
  '/api/chat/messages'
];

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': JSON_CONTENT_TYPE,
      ...CORS_HEADERS,
      ...extraHeaders
    }
  });
}

function handleHealth(): Response {
  return jsonResponse({
    status: 'ok',
    game: 'TAGAZE',
    version: APP_VERSION,
    dataVersion: DATA_SCHEMA_VERSION,
    timestamp: new Date().toISOString()
  });
}

function handleVersion(): Response {
  return jsonResponse({
    appVersion: APP_VERSION,
    dataVersion: DATA_SCHEMA_VERSION,
    status: 'ok'
  });
}

function handleDocs(): Response {
  return jsonResponse({
    name: 'TAGAZE Text RPG Engine API & MCP Documentation',
    version: '1.0.0',
    description: '安迦羅大陸純文字慢節奏非同步 RPG 引擎雙端口通訊指南，支援人類 Web UI 與自主 AI 代理。',
    restEndpoints: [
      { method: 'POST', path: '/api/auth/login', purpose: '玩家/代理登入，獲取 Bearer Token' },
      { method: 'POST', path: '/api/auth/register', purpose: '新冒險者帳號註冊' },
      { method: 'GET', path: '/api/game/affordances', purpose: '環境語義可供性導覽 (所在城區、當前可做動作與目的)' },
      { method: 'GET', path: '/api/game/races', purpose: '查詢安迦羅大陸 6 大正統種族' },
      { method: 'GET', path: '/api/game/origins', purpose: '查詢 3 大出身背景' },
      { method: 'GET', path: '/api/game/facilities', purpose: '查詢聖都 11 處功能設施與駐守 NPC' },
      { method: 'GET', path: '/api/game/commissions', purpose: '查詢 33 項冒險委託與崗位要求' },
      { method: 'POST', path: '/api/characters', purpose: '在帳號槽位創建新角色' },
      { method: 'GET', path: '/api/forum/boards', purpose: '查閱 BBS 公開與機密看板' },
      { method: 'GET', path: '/api/forum/boards/:boardId/posts', purpose: '查閱指定看板之文章列表' },
      { method: 'POST', path: '/api/chat/messages', purpose: '於公共 IRC 頻道路由發言 (冷卻 3 秒)' },
      { method: 'POST', path: '/mcp', purpose: 'Model Context Protocol (MCP) JSON-RPC 2.0 端點' }
    ],
    mcpTools: ALL_MCP_TOOL_SCHEMAS.map((t) => ({
      name: t.name,
      description: t.description,
      parameters: t.inputSchema
    }))
  });
}

function handleNotFound(request: Request, url: URL): Response {
  const path = url.pathname;
  if (path.startsWith('/api') || path.startsWith('/mcp')) {
    return jsonResponse(
      {
        statusCode: 404,
        error: 'NOT_FOUND',
        message: `Route ${request.method} ${path}${url.search} not found.`,
        availableEndpoints: AVAILABLE_ENDPOINTS
      },
      404
    );
  }
  return jsonResponse({ error: 'Not Found' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 200, headers: { ...CORS_HEADERS } });
    }

    // Version gate: every /api path except /api/version.
    let softUpdateNotice: string | null = null;
    if (path.startsWith('/api') && path !== '/api/version') {
      const comp = evaluateVersionCompatibility(
        request.headers.get('x-client-version') ?? undefined,
        request.headers.get('x-data-version') ?? undefined
      );
      if (comp.status === 'HARD_UPDATE') {
        return jsonResponse(
          { error: 'UPGRADE_REQUIRED', requiredVersion: comp.requiredVersion },
          426
        );
      }
      if (comp.status === 'SOFT_UPDATE') {
        softUpdateNotice = comp.notice || 'DATA_OUTDATED';
      }
    }

    const extraHeaders: Record<string, string> = softUpdateNotice
      ? { 'X-Data-Update-Notice': softUpdateNotice }
      : {};

    if (request.method === 'GET' && path === '/api/health') {
      const res = handleHealth();
      return applyExtraHeaders(res, extraHeaders);
    }
    if (request.method === 'GET' && path === '/api/version') {
      return handleVersion();
    }
    if (request.method === 'GET' && path === '/api/docs') {
      const res = handleDocs();
      return applyExtraHeaders(res, extraHeaders);
    }

    // /bbs and /forum serve the bbs.html asset. The assets binding only
    // matches exact paths, so /bbs would not resolve to bbs.html on its own.
    if (request.method === 'GET' && (path === '/bbs' || path === '/forum')) {
      return withCors(await env.ASSETS.fetch(new URL('/bbs.html', url)));
    }

    // /api/* and /mcp must NEVER return SPA HTML.
    if (path.startsWith('/api') || path.startsWith('/mcp')) {
      return handleNotFound(request, url);
    }

    // Every other GET goes to Static Assets, with an index.html fallback
    // for unknown frontend routes (SPA fallback). Non-GET requests keep the
    // plain JSON 404, matching Fastify's setNotFoundHandler.
    if (request.method === 'GET') {
      return withCors(await serveSpaAsset(env, url));
    }

    return handleNotFound(request, url);
  }
};

async function serveSpaAsset(env: Env, url: URL): Promise<Response> {
  const res = await env.ASSETS.fetch(url);
  if (res.status !== 404) {
    return res;
  }
  return env.ASSETS.fetch(new URL('/index.html', url));
}

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(res.body, { status: res.status, headers });
}

function applyExtraHeaders(res: Response, extra: Record<string, string>): Response {
  if (Object.keys(extra).length === 0) {
    return res;
  }
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(extra)) {
    headers.set(key, value);
  }
  return new Response(res.body, { status: res.status, headers });
}
