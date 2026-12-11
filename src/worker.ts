/// <reference path="../worker-configuration.d.ts" />
import { APP_VERSION, DATA_SCHEMA_VERSION, evaluateVersionCompatibility } from './domain/config/versionConfig';
import { ALL_MCP_TOOL_SCHEMAS } from './server/mcp/types';
import { D1Store } from './server/db/d1Store';
import type { StoredCharacter } from './server/db/fileDb';
import { hashPassword, verifyPassword, generateAuthToken, verifyAuthToken } from './server/utils/cryptoAuth';
import { issueSsoTicket, consumeSsoTicket } from './domain/auth/ssoTicketService';
import { createCharacter, calculateDerivedStats, RACE_PROFILES } from './domain/character/character';
import type { RaceType, Gender, BackgroundType } from './domain/character/types';
import { generateCharacterPublicId, isNicknameAvailable } from './domain/social/characterIdGenerator';

// Step 1 scaffolding: only the three static endpoints (health / version / docs).
// Step 2 added Static Assets routing: /api/* and /mcp keep the JSON handlers
// below (never SPA HTML); every other GET goes to the assets binding, with an
// explicit index.html fallback. No D1 access, no secrets, no Durable Objects
// (step 6), no Cron trigger (step 7). Routing is hand-written, zero dependencies.
//
// Step 4 added auth + character routes (D1-backed, via D1Store):
// POST /api/auth/login, /register, /select-character, /save-character,
// GET /api/auth/test-accounts, POST /api/auth/sync, /bind, /sso-ticket,
// /sso-consume; POST /api/characters, GET /api/characters/user/:userId,
// GET /api/characters/:id, DELETE /api/characters/:id,
// PUT /api/characters/:id/skills/thresholds.
// Handler logic mirrors src/server/routes/auth.ts and character.ts; only the
// transport (Request/Response) and the store (fileDb/inMemoryDb -> D1Store)
// changed. Deviations from the Fastify originals are marked [STEP4] below.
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
  // D1 binding declared in wrangler.toml. Step 4 queries it via D1Store.
  DB: D1Database;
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

    // Step 4: auth + character routes (D1-backed). A null return means
    // "not my route"; fall through to the generic handling below.
    const authRes = await routeAuth(request, env, extraHeaders);
    if (authRes) return authRes;
    const charRes = await routeCharacter(request, env, url, extraHeaders);
    if (charRes) return charRes;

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

// ---------------------------------------------------------------------------
// Step 4: auth + character routes (D1-backed)
// Ported from src/server/routes/auth.ts and src/server/routes/character.ts.
// ---------------------------------------------------------------------------

async function readJsonBody(request: Request): Promise<Record<string, any> | null> {
  try {
    const body: unknown = await request.json();
    return body !== null && typeof body === 'object' ? (body as Record<string, any>) : null;
  } catch {
    return null;
  }
}

// [STEP4] auditLogger 寫 fs（data/logs/audit.log），不能進 Worker。
// 本步先以 console.log 保留同等事件內容（Workers Logs 可查）；
// 稽核是否寫入 D1 telemetry 表，由第 5/6 步決定（見範圍調查第 2 節）。
function logAudit(category: string, entityId: string, action: string, details?: Record<string, unknown>): void {
  const detailStr = details
    ? ' ' + Object.entries(details).map(([k, v]) => `${k}: ${v}`).join(', ')
    : '';
  console.log(`[AUDIT] [${category}] [${entityId}] ${action}${detailStr}`);
}

async function routeAuth(
  request: Request,
  env: Env,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const store = new D1Store(env.DB);

  // 1. Email + Password Login
  if (method === 'POST' && path === '/api/auth/login') {
    const body = await readJsonBody(request);
    const email = body?.email as string | undefined;
    const password = body?.password as string | undefined;
    if (!email || !password) {
      return jsonResponse({ error: 'Missing Credentials', message: '請輸入電子郵件與密碼。' }, 400, extraHeaders);
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      logAudit('AUTH', email, 'LOGIN_FAILED', { reason: 'user_not_found' });
      return jsonResponse({ error: 'Unauthorized', message: '帳號不存在，請先進行註冊。' }, 401, extraHeaders);
    }
    if (!verifyPassword(password, user.passwordHash)) {
      logAudit('AUTH', user.id, 'LOGIN_FAILED', { reason: 'wrong_pwd' });
      return jsonResponse({ error: 'Unauthorized', message: '密碼錯誤。' }, 401, extraHeaders);
    }
    logAudit('AUTH', user.id, 'LOGIN_SUCCESS', { email: user.email });
    const characters = await store.getCharactersForUser(user.id);
    const token = generateAuthToken(user.id);
    return jsonResponse(
      {
        success: true,
        token,
        user: { id: user.id, email: user.email, characterIds: user.characterIds },
        characters
      },
      200,
      extraHeaders
    );
  }

  // 2. Email + Password Registration
  if (method === 'POST' && path === '/api/auth/register') {
    const body = await readJsonBody(request);
    const email = body?.email as string | undefined;
    const password = body?.password as string | undefined;
    if (!email || !password) {
      return jsonResponse({ error: 'Missing Credentials', message: '請輸入電子郵件與密碼。' }, 400, extraHeaders);
    }
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return jsonResponse({ error: 'Conflict', message: '此電子郵件已被註冊。' }, 409, extraHeaders);
    }
    const user = await store.createUser(email, hashPassword(password));
    logAudit('AUTH', user.id, 'REGISTER', { email: user.email });
    const token = generateAuthToken(user.id);
    return jsonResponse(
      {
        success: true,
        token,
        user: { id: user.id, email: user.email, characterIds: [] },
        characters: []
      },
      200,
      extraHeaders
    );
  }

  // 3. Select Active Character
  if (method === 'POST' && path === '/api/auth/select-character') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    if (!characterId) {
      return jsonResponse({ error: 'Missing characterId', message: '請指定角色編號。' }, 400, extraHeaders);
    }
    const char = await store.getCharacterById(characterId);
    if (!char) {
      return jsonResponse({ error: 'Not Found', message: '找不到指定角色。' }, 404, extraHeaders);
    }
    return jsonResponse({ success: true, character: char }, 200, extraHeaders);
  }

  // 4. Save Character Progress
  if (method === 'POST' && path === '/api/auth/save-character') {
    const body = await readJsonBody(request);
    const character = body?.character as StoredCharacter | undefined;
    if (!character || !character.id) {
      return jsonResponse({ error: 'Invalid Data', message: '缺少角色資料或 ID。' }, 400, extraHeaders);
    }
    const existing = await store.getCharacterById(character.id);
    if (existing) {
      if (character.silver !== undefined && character.silver > (existing.silver || 0) + 1000) {
        character.silver = existing.silver; // Reject illegal currency inflation
      }
      if (!character.userId) {
        character.userId = existing.userId;
      }
    }
    await store.saveCharacter(character);
    return jsonResponse({ success: true, savedAt: new Date().toISOString() }, 200, extraHeaders);
  }

  // 5. Test Accounts List (For Admin & Testing)
  if (method === 'GET' && path === '/api/auth/test-accounts') {
    const users = await store.getAllUsers();
    const accounts = [];
    for (const u of users) {
      const chars = await store.getCharactersForUser(u.id);
      accounts.push({
        id: u.id,
        email: u.email,
        characterCount: u.characterIds.length,
        characters: chars.map((c) => ({ id: c.id, playerName: c.playerName, level: c.level }))
      });
    }
    return jsonResponse({ success: true, accounts }, 200, extraHeaders);
  }

  // 6. Existing Clerk Auth Handshake & Sync (Backward Compatible, no DB)
  if (method === 'POST' && path === '/api/auth/sync') {
    const body = (await readJsonBody(request)) ?? {};
    const { clerkUserId, email, deviceUuid, playerName, race, gender } = body as {
      clerkUserId?: string;
      email?: string;
      deviceUuid?: string;
      playerName?: string;
      race?: string;
      gender?: string;
    };
    if (!clerkUserId && !deviceUuid) {
      return jsonResponse(
        { error: 'Missing Identifier', message: 'Either clerkUserId or deviceUuid must be provided.' },
        400,
        extraHeaders
      );
    }
    const userSnapshot = {
      userId: clerkUserId || `guest_${deviceUuid}`,
      clerkUserId: clerkUserId || null,
      deviceUuid: deviceUuid || null,
      email: email || null,
      isGuest: !clerkUserId,
      character: {
        id: `char_${clerkUserId || deviceUuid}`,
        playerName: playerName || null,
        race: race || null,
        gender: gender || null,
        isCreated: Boolean(playerName && race && gender),
        level: 1,
        unassignedExp: 1200,
        silverBalance: 0,
        angaraGold: 0,
        reputation: 100,
        stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0, spr: 0 }
      }
    };
    return jsonResponse(
      {
        success: true,
        message: clerkUserId ? 'Clerk 帳號連線驗證成功' : '遊客帳號連線成功',
        user: userSnapshot
      },
      200,
      extraHeaders
    );
  }

  // 7. Account Binding API (no DB)
  if (method === 'POST' && path === '/api/auth/bind') {
    const body = await readJsonBody(request);
    const deviceUuid = body?.deviceUuid as string | undefined;
    const clerkUserId = body?.clerkUserId as string | undefined;
    if (!deviceUuid || !clerkUserId) {
      return jsonResponse(
        { error: 'Invalid Request', message: 'deviceUuid and clerkUserId are required for binding.' },
        400,
        extraHeaders
      );
    }
    return jsonResponse(
      {
        success: true,
        message: `成功將遊客裝置 (${deviceUuid}) 綁定至 Clerk 帳號 (${clerkUserId})！`,
        boundAt: new Date().toISOString()
      },
      200,
      extraHeaders
    );
  }

  // 8. Issue Cross-End SSO Ticket
  if (method === 'POST' && path === '/api/auth/sso-ticket') {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Unauthorized', message: '未提供有效認證憑證。' }, 401, extraHeaders);
    }
    const token = authHeader.replace('Bearer ', '').trim();
    const verified = verifyAuthToken(token);
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '憑證無效或已過期。' }, 401, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const characterId = (body as { characterId?: string }).characterId;
    const user = await store.getUserById(verified.userId);
    if (!user) {
      return jsonResponse({ error: 'Not Found', message: '找不到對應冒險者帳號。' }, 404, extraHeaders);
    }
    const targetCharId = characterId || (user.characterIds.length > 0 ? user.characterIds[0] : `char_${user.id}`);
    const ssoTicket = issueSsoTicket(user.id, targetCharId);
    logAudit('AUTH', user.id, 'ISSUE_SSO_TICKET', { characterId: targetCharId, ticket: ssoTicket });
    return jsonResponse({ success: true, ssoTicket }, 200, extraHeaders);
  }

  // 9. Consume Cross-End SSO Ticket
  // [STEP4] 注意：票券存在 domain/auth/ssoTicketService 的行程內 Map。
  // workerd 本機 dev 是單一 isolate 可用；正式環境多 isolate 下同一張票
  // 未必能在發票的 isolate 之外兌換。第 8/9 步決定身分模型時，票券須改
  // 放 D1 或 KV，本步只忠實移植行為。
  if (method === 'POST' && path === '/api/auth/sso-consume') {
    const body = (await readJsonBody(request)) ?? {};
    const ssoTicket = (body as { ssoTicket?: string }).ssoTicket;
    if (!ssoTicket) {
      return jsonResponse(
        { success: false, error: 'MISSING_SSO_TICKET', message: '未提供 SSO 票券。' },
        400,
        extraHeaders
      );
    }
    const result = consumeSsoTicket(ssoTicket);
    if (!result.valid) {
      return jsonResponse(
        { success: false, error: 'INVALID_OR_EXPIRED_SSO_TICKET', message: 'SSO 票券無效或已過期。' },
        400,
        extraHeaders
      );
    }
    const user = await store.getUserById(result.userId);
    if (!user) {
      return jsonResponse(
        { success: false, error: 'USER_NOT_FOUND', message: '票券關聯之帳號已不存在。' },
        404,
        extraHeaders
      );
    }
    const character = (await store.getCharacterById(result.characterId)) || null;
    const token = generateAuthToken(user.id);
    logAudit('AUTH', user.id, 'CONSUME_SSO_TICKET', { characterId: result.characterId });
    return jsonResponse(
      {
        success: true,
        token,
        user: { id: user.id, email: user.email, characterIds: user.characterIds },
        character
      },
      200,
      extraHeaders
    );
  }

  return null;
}

async function routeCharacter(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  const store = new D1Store(env.DB);

  // POST /api/characters - Create character
  if (method === 'POST' && path === '/api/characters') {
    const body = await readJsonBody(request);
    const userId = body?.userId as string | undefined;
    const playerName = body?.playerName as string | undefined;
    const gender = body?.gender as Gender | undefined;
    const race = body?.race as RaceType | undefined;
    if (!playerName || !race || !gender) {
      return jsonResponse(
        { error: 'Missing required character fields (playerName, race, gender)' },
        400,
        extraHeaders
      );
    }
    // [STEP4] 收緊：Fastify 版 userId 缺失時會在 inMemoryDb 補假 user，
    // 且 fileDb.saveCharacter 找不到 user 也不報錯，留下孤兒角色；
    // D1 以 Character.userId 表達歸屬，userId 缺失或帳號不存在直接拒絕。
    if (!userId) {
      return jsonResponse({ error: 'Missing userId' }, 400, extraHeaders);
    }
    const user = await store.getUserById(userId);
    if (!user) {
      return jsonResponse({ error: 'User not found' }, 404, extraHeaders);
    }

    // Check unique nickname across active characters
    const activeChars = await store.getAllCharacters();
    const activeNames = Array.from(
      new Set(activeChars.map((c) => c.playerName || (c as { name?: string }).name))
    ).filter(Boolean);
    if (!isNicknameAvailable(playerName, activeNames as string[])) {
      return jsonResponse(
        { error: 'NICKNAME_COLLISION', message: '[系統] 該暱稱已被其他冒險者登記。' },
        400,
        extraHeaders
      );
    }

    // Check account character limit (Max 3)
    const userChars = await store.getCharactersForUser(userId);
    if (userChars.length >= 3) {
      return jsonResponse({ error: '[系統] 角色數量已達上限3名。' }, 400, extraHeaders);
    }

    // Validate race string against canon RACE_PROFILES
    if (!(race in RACE_PROFILES)) {
      return jsonResponse(
        {
          error: 'INVALID_RACE',
          message: `Invalid race: "${race}". Allowed races: human, highlander, half_elf, halfling, swamp_kin, beast_kin.`,
          validRaces: ['human', 'highlander', 'half_elf', 'halfling', 'swamp_kin', 'beast_kin']
        },
        400,
        extraHeaders
      );
    }

    const validRace: RaceType = race as RaceType;
    const origin = ((body as { origin?: string }).origin || 'commoner') as BackgroundType;
    const char = createCharacter(playerName, validRace, origin);
    const derived = calculateDerivedStats(char);

    const createdAt = Date.now();
    const hashId = generateCharacterPublicId(userId || 'default_user', createdAt);

    const fullChar = {
      ...char,
      combatStats: derived,
      gender: gender || 'male',
      hashId,
      createdAt,
      bio: '',
      peakReputation: char.reputation || 0,
      friends: [],
      mailbox: [],
      skillThresholdMode: 'simple' as const,
      skillThresholds: {},
      formulaSlots: [null, null, null],
      skills: {
        SK10102: 1,
        SK30102: 1,
        SK40103: 1,
        SK50101: 1
      },
      inventory: [],
      equippedItems: [],
      learnedSkills: [],
      equippedSkills: [],
      currentRegion: '聖都安迦羅',
      currentTownId: 1001,
      currentStoryActId: 'act_10000_00',
      currentStoryNodeIndex: 0,
      completedActs: [],
      title: ''
    };

    // [STEP4] Worker 沒有跨請求共用記憶體，不寫 inMemoryDb（db.characters）；
    // 執行期角色快取是第 6 步 Durable Objects 的範圍。
    await store.saveCharacter({ ...fullChar, userId } as unknown as StoredCharacter);

    logAudit('CHAR', char.id, 'CREATE_CHARACTER', { name: char.playerName, userId });
    return jsonResponse({ success: true, character: fullChar }, 200, extraHeaders);
  }

  // GET /api/characters/user/:userId - Fetch all characters for user
  if (method === 'GET' && path.startsWith('/api/characters/user/')) {
    const userId = decodeURIComponent(path.slice('/api/characters/user/'.length));
    const chars = await store.getCharactersForUser(userId);
    return jsonResponse({ success: true, characters: chars }, 200, extraHeaders);
  }

  // GET /api/characters/:id - Fetch character profile
  // DELETE /api/characters/:id - Delete character
  // PUT /api/characters/:id/skills/thresholds - Configure Skill Thresholds
  const segments = path.split('/').filter(Boolean);
  if (segments.length >= 3 && segments[0] === 'api' && segments[1] === 'characters') {
    const charId = decodeURIComponent(segments[2]);
    if (method === 'GET' && segments.length === 3) {
      const char = await store.getCharacterById(charId);
      if (!char) {
        return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
      }
      return jsonResponse({ character: char }, 200, extraHeaders);
    }
    if (method === 'DELETE' && segments.length === 3) {
      const ok = await store.deleteCharacter(charId);
      if (!ok) {
        return jsonResponse({ error: 'Character not found or could not be deleted' }, 404, extraHeaders);
      }
      logAudit('CHAR', charId, 'DELETE_CHARACTER');
      return jsonResponse({ success: true }, 200, extraHeaders);
    }
    if (method === 'PUT' && segments.length === 5 && segments[3] === 'skills' && segments[4] === 'thresholds') {
      const char = await store.getCharacterById(charId);
      if (!char) {
        return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
      }
      const body = (await readJsonBody(request)) ?? {};
      const patch = body as {
        skillThresholdMode?: 'simple' | 'advanced';
        skillThresholds?: Record<string, unknown>;
        formulaSlots?: Array<unknown[] | null>;
      };
      if (patch.skillThresholdMode !== undefined) {
        (char as { skillThresholdMode?: 'simple' | 'advanced' }).skillThresholdMode = patch.skillThresholdMode;
      }
      if (patch.skillThresholds !== undefined) {
        (char as { skillThresholds?: Record<string, unknown> }).skillThresholds = patch.skillThresholds;
      }
      if (patch.formulaSlots !== undefined) {
        (char as { formulaSlots?: Array<unknown[] | null> }).formulaSlots = patch.formulaSlots;
      }
      await store.saveCharacter(char);
      return jsonResponse(
        {
          success: true,
          skillThresholdMode: (char as { skillThresholdMode?: string }).skillThresholdMode,
          skillThresholds: (char as { skillThresholds?: Record<string, unknown> }).skillThresholds,
          formulaSlots: (char as { formulaSlots?: Array<unknown[] | null> }).formulaSlots
        },
        200,
        extraHeaders
      );
    }
  }

  return null;
}
