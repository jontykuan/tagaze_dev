/// <reference path="../worker-configuration.d.ts" />
import { APP_VERSION, DATA_SCHEMA_VERSION, evaluateVersionCompatibility } from './domain/config/versionConfig';
import { ALL_MCP_TOOL_SCHEMAS } from './server/mcp/types';
import { handleMcpJsonRpc, mcpInfoResponse } from './server/mcp/jsonRpc';
import type { McpExecutorDeps } from './server/mcp/executor';
import { resolveMcpCaller, claimMuseToken, describeOwnerPairings, parseEnvCsv, sha256Hex } from './server/mcp/identity';
import { buildMcpCallLogEntry, logMcpCall, pruneMcpCallLog } from './server/mcp/mcpLog';
import { RateLimiter } from './domain/security/rateLimiter';

const mcpRateLimiter = new RateLimiter();
import { buildFullCharacter } from './server/character/characterFactory';
import { D1Store } from './server/db/d1Store';
import type { ChatMessageRecord, UserMailRow } from './server/db/d1Store';
import { computeFit, scopeFitSummary, computeApplicantFit, findCommissionForDestination } from './server/party/fit';
import type { StoredCharacter, StoredMail, StoredPost, StoredReply } from './server/db/fileDb';
import { hashPassword, verifyPassword, generateAuthToken, verifyAuthToken } from './server/utils/cryptoAuth';
import { buildSpectatorFeedPayload, hydrateCharactersStoryProgress } from './server/mcp/spectatorFeed';
import { RACE_PROFILES, ORIGIN_PROFILES } from './domain/character/character';
import type { RaceType, Gender, BackgroundType } from './domain/character/types';
import { isNicknameAvailable } from './domain/social/characterIdGenerator';
// [STEP5] 靜態種子資料（src/data 純 TS，無 Node API；gameDataRepo 的
// 靜態讀取改由 worker 直接讀種子，見 buildGameDataMaps）。
import { SEEDED_QUEST_ACTS } from './data/storyActs';
import { SEEDED_REGIONS } from './data/regionsAndTowns';
import { SEEDED_FACILITIES } from './data/facilitiesAndNpcs';
import { canViewSeededPost } from './data/forumSeedPosts';
import { buildForumDiscussionExportReport, formatForumDiscussionExportMarkdown } from './domain/forum/discussionExport';
import {
  listCharactersForGm,
  inspectCharacterForGm,
  patchCharacterForGm,
  deleteCharacterForGm,
  sendGmAidMail,
  type GmCharacterPatch,
  type GmAidMailInput
} from './server/gm/gmAdminService';
import { sanitizeUntrustedText } from './domain/security/textSanitizer';
import { SEEDED_COMMISSIONS } from './data/commissions';
import { SEEDED_ITEMS, findMasterItem } from './data/items';
import { assertItemCirculationAllowed } from './domain/item/circulationGuard';
import { SEEDED_SKILLS } from './data/skills';
import { SEEDED_MAILS, findMasterMail } from './data/mails';
import type { MasterMail } from './data/mails';
import { checkActionAffordance } from './domain/affordance/actionPermissionGate';
import { formatCompressedViewport } from './domain/viewport/viewportFormatter';
import { postChatMessage, createRateLimitTracker } from './domain/chat/chat';
import type { RateLimitTracker } from './domain/chat/chat';
import { PhaseTokenPool } from './domain/pool/tokenPool';
import type { PoolToken } from './domain/pool/types';
import { createPartyHelper, applyToPartyHelper } from './server/routes/mission';
import { dispatchParty, newMissionId } from './server/engine/missionDispatch';
import type { Party, PartyRole } from './domain/mission/types';
import { calculateFriendCapacity, canAddFriend } from './domain/social/friendCapacityEvaluator';
import { removeFriend, acceptFriendInvite } from './domain/social/friendshipEngine';
import { serializeCharacterCard, freezeCombatSnapshot } from './domain/social/characterCardSnapshot';
import { deliverMail } from './domain/social/mailboxEngine';
import type { MailItem } from './domain/social/mailboxEngine';

// [STEP6] Durable Objects（GameRoom 每委託一個、ChatHub 全域一個）。
// DO 類別須由 main 模組匯出，wrangler 才能綁定。
export { GameRoom } from './server/do/gameRoom';
export { ChatHub } from './server/do/chatHub';

// Step 1 scaffolding: only the three static endpoints (health / version / docs).
// Step 2 added Static Assets routing: /api/* and /mcp keep the JSON handlers
// below (never SPA HTML); every other GET goes to the assets binding, with an
// explicit index.html fallback. No D1 access, no secrets, no Durable Objects
// (step 6). Step 7 added the scheduled handler (Cron every 15 min, dispatch
// only — see runCronDispatch). Routing is hand-written, zero dependencies.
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
// Step 5 added the remaining routes (same pattern; deviations marked
// [STEP5]): agentAuth 1, gameData 20, forum 12, chat 2, mission 6, social 10,
// telemetry 1, story/status 1. Step 6 wired mission tick and incident
// voting to the Durable Objects (GameRoom per mission, ChatHub global);
// they no longer return 501.
// Step 8 added /mcp (JSON-RPC 2.0, real operations via D1Store/DO;
// see routeMcp). /ws is owned by step 6:
// the fetch handler routes WebSocket upgrades to the Durable Objects
// (GameRoom per mission, ChatHub global).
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
  // [STEP5] Agent 開發者金鑰（逗號分隔），對應 Fastify 的
  // process.env.VALID_AGENT_KEYS。Worker 沒有 NODE_ENV=test 的示範金鑰
  // 預設值；未設定時 agent-login 一律 401（見 routeAgentAuth）。
  VALID_AGENT_KEYS?: string;
  // [PT-20] GM 主人 userId 白名單（逗號分隔）：允許認領多把 Muse token
  // 與同主人多角色互動；未設定時全部主人皆受 1:1 與分身防護約束。
  GM_OWNER_IDS?: string;
  // [PT-20] 強制 Muse token 必須先由主人認領配對才可呼叫 MCP 遊戲工具。
  // 預設開啟（僅設為 'false' 時放寬供舊本機測試腳本使用）。
  REQUIRE_MUSE_PAIRING?: string;
  // [2026-12-28] 維運論壇討論匯出端點（GET /api/admin/forum/export）專用金鑰；
  // 未設定時一律拒絕（fail-closed，無預設值）。
  ADMIN_EXPORT_KEY?: string;
  // [STEP9] 密碼雜湊 pepper 與權杖 HMAC 密鑰，只讀 Worker secrets
  //（wrangler secret put AUTH_SALT／AUTH_SECRET，部署前設定）。
  // 程式碼內沒有任何寫死值、預設值或 fallback；未設定時呼叫端拋錯。
  AUTH_SALT: string;
  AUTH_SECRET: string;
  // [STEP6] Durable Objects 綁定（見 wrangler.toml）。
  GAME_ROOM: DurableObjectNamespace;
  CHAT_HUB: DurableObjectNamespace;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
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

const DEPRECATED_WRITE_MESSAGE = '此寫入端點已停用，請改由 MCP 工具執行遊戲操作。';

const DEPRECATED_STATIC_WRITE_ROUTES: Record<string, string> = {
  'POST /api/auth/save-character': 'game_act',
  'POST /api/characters': 'game_create_character',
  'POST /api/game/action': 'game_act',
  'POST /api/game/acts/complete': 'game_advance_story',
  'POST /api/game/shop/buy': 'game_act',
  'POST /api/game/skills/train': 'game_advance_story',
  'POST /api/game/sidequests/advance': 'game_advance_story',
  'POST /api/game/mails/claim': 'game_claim_mail',
  'POST /api/chat/messages': 'game_chat_irc',
  'POST /api/parties': 'game_form_party',
  'POST /api/social/card/update': 'game_act',
  'POST /api/social/friends/invite': 'game_manage_companion',
  'POST /api/social/friends/respond': 'game_manage_companion',
  'POST /api/social/mail/send': 'game_read_mail',
  'POST /api/social/mail/lock': 'game_read_mail'
};

const DEPRECATED_PARTY_SUBROUTES: Record<string, string> = {
  apply: 'game_apply_party',
  review: 'game_review_application',
  ready: 'game_ready',
  'close-recruitment': 'game_form_party',
  messages: 'game_chat_irc',
  'division-proposals': 'game_propose_division',
  remove: 'game_leave_party',
  'build-proposals': 'game_propose_division',
  start: 'game_dispatch_mission'
};

export function matchDeprecatedWriteRoute(method: string, path: string): string | null {
  const staticHit = DEPRECATED_STATIC_WRITE_ROUTES[`${method} ${path}`];
  if (staticHit) return staticHit;

  const segments = path.split('/').filter(Boolean);
  if (segments[0] !== 'api') return null;

  if (method === 'DELETE' && segments.length === 3 && segments[1] === 'characters') {
    return 'game_act';
  }
  if (
    method === 'PUT' &&
    segments.length === 5 &&
    segments[1] === 'characters' &&
    segments[3] === 'skills' &&
    segments[4] === 'thresholds'
  ) {
    return 'game_act';
  }
  if (
    method === 'POST' &&
    segments.length === 5 &&
    segments[1] === 'forum' &&
    segments[2] === 'posts'
  ) {
    if (segments[4] === 'bid' || segments[4] === 'buyout') return 'game_auction_bid';
    if (segments[4] === 'settle') return 'game_auction_settle';
  }
  if (method === 'POST' && segments.length === 4 && segments[1] === 'events' && segments[3] === 'vote') {
    return 'game_vote';
  }
  if (method === 'POST' && segments.length === 4 && segments[1] === 'parties') {
    return DEPRECATED_PARTY_SUBROUTES[segments[3]] ?? null;
  }
  if (method === 'POST' && segments.length === 4 && segments[1] === 'missions' && segments[3] === 'tick') {
    return 'cron_scheduled_only';
  }
  if (method === 'DELETE' && segments.length === 5 && segments[1] === 'social') {
    if (segments[2] === 'friends') return 'game_manage_companion';
    if (segments[2] === 'mail') return 'game_read_mail';
  }
  return null;
}

function deprecatedEndpointResponse(mcpTool: string, extraHeaders: Record<string, string> = {}): Response {
  return jsonResponse(
    {
      error: 'ENDPOINT_DEPRECATED',
      message: DEPRECATED_WRITE_MESSAGE,
      mcpTool
    },
    410,
    extraHeaders
  );
}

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

// [STEP6] 把請求原樣轉給 Durable Object。101（WebSocket Upgrade）
// 直接回傳，不可重包 Response（webSocket 會遺失）；其餘回應補上
// Worker 的 extraHeaders（版本 soft notice）。
async function forwardToDurableObject(
  stub: DurableObjectStub,
  request: Request,
  extraHeaders: Record<string, string>
): Promise<Response> {
  const res = await stub.fetch(request);
  if (res.status === 101) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(extraHeaders)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
}

// [STEP6] 通知 ChatHub 把一則已寫入 D1 的聊天訊息廣播給全域連線
// （再轉播進各委託房間）。best-effort：失敗不影響 POST 本身的回應。
async function notifyChatHubBroadcast(env: Env, message: unknown): Promise<void> {
  try {
    const stub = env.CHAT_HUB.get(env.CHAT_HUB.idFromName('global'));
    await stub.fetch(
      new Request('http://internal/__internal/relay-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      })
    );
  } catch {
    // 廣播失敗不影響聊天寫入本身。
  }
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

    // [STEP6] WebSocket：單一 /ws 端點，依 missionId 分流。
    // ?missionId=<id> -> 該委託的 GameRoom；無參數 -> 全域 ChatHub。
    // 非 Upgrade 請求回 400，不走 SPA fallback。
    if (request.method === 'GET' && path === '/ws') {
      if ((request.headers.get('Upgrade') ?? '').toLowerCase() !== 'websocket') {
        return jsonResponse({ error: 'WEBSOCKET_UPGRADE_REQUIRED', message: '/ws 只接受 WebSocket Upgrade 請求。' }, 400, extraHeaders);
      }
      const missionId = url.searchParams.get('missionId');
      if (missionId) {
        const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(missionId));
        return forwardToDurableObject(stub, request, extraHeaders);
      }
      const stub = env.CHAT_HUB.get(env.CHAT_HUB.idFromName('global'));
      return forwardToDurableObject(stub, request, extraHeaders);
    }

    // [wiring-06] Legacy gameplay REST write lockdown: force all gameplay mutations through /mcp.
    const deprecatedMcpTool = matchDeprecatedWriteRoute(request.method, path);
    if (deprecatedMcpTool) {
      return deprecatedEndpointResponse(deprecatedMcpTool, extraHeaders);
    }

    // Step 4: auth + character routes (D1-backed). A null return means
    // "not my route"; fall through to the generic handling below.
    const authRes = await routeAuth(request, env, extraHeaders);
    if (authRes) return authRes;
    const charRes = await routeCharacter(request, env, url, extraHeaders);
    if (charRes) return charRes;

    // Step 5: remaining routes (D1-backed). Same null convention.
    if (request.method === 'GET' && path === '/api/story/status') {
      const res = jsonResponse({ act: 1, location: '聖都醫務室', npc: ['希魯魯', '貝加', '巴尼'] }, 200, extraHeaders);
      return res;
    }
    const agentAuthRes = await routeAgentAuth(request, env, extraHeaders);
    if (agentAuthRes) return agentAuthRes;
    const gameRes = await routeGameData(request, env, url, extraHeaders);
    if (gameRes) return gameRes;
    const forumRes = await routeForum(request, env, url, extraHeaders);
    if (forumRes) return forumRes;
    const adminExportRes = await routeAdminForumExport(request, env, url, extraHeaders);
    if (adminExportRes) return adminExportRes;
    const gmAdminRes = await routeGmAdmin(request, env, url, extraHeaders);
    if (gmAdminRes) return gmAdminRes;
    const chatRes = await routeChat(request, env, url, extraHeaders);
    if (chatRes) return chatRes;
    const missionRes = await routeMission(request, env, url, extraHeaders);
    if (missionRes) return missionRes;
    const socialRes = await routeSocial(request, env, url, extraHeaders);
    if (socialRes) return socialRes;
    const telemetryRes = await routeTelemetry(request, env, extraHeaders);
    if (telemetryRes) return telemetryRes;
    const mcpRes = await routeMcp(request, env, extraHeaders);
    if (mcpRes) return mcpRes;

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
  },

  // [STEP7] Cron 驅動（見 wrangler.toml [triggers]，每 15 分鐘，對齊
  // :00/:15/:30/:45）。只做派發，不做重活（免費方案 Cron 每次只有
  // 10 ms CPU）：三次 D1 查詢（已 ready 隊伍／到期委託／作用中等待期），
  // 再逐一叫 DO；tick 計算、投票、廣播全在 DO 內（每請求 30 秒 CPU）。
  // 到期以 scheduledTime（本時間帶邊界）為準，不是 handler 執行當下。
  async scheduled(event: ScheduledEvent, env: Env, _ctx: ExecutionContext): Promise<void> {
    await runCronDispatch(env, event.cron, new Date(event.scheduledTime));
  }
};

// [STEP7] Cron 一次觸發做的三件事（查 D1、逐一叫 DO，絕不每隊輪詢）：
// (a) 已 ready 隊伍自動出發（有幾隊派幾次 GameRoom dispatch）；
// (b) 到期委託各推進一個 tick（GameRoom cron-tick，DO 內再驗到期）；
// (c) 作用中等待期超時者惰性移出最後一人。單隊／單委託失敗不中斷
// 其餘派發；結果以 [CRON] 單行 JSON 寫 log（Workers Logs 可查）。
async function runCronDispatch(env: Env, cron: string, slotTime: Date): Promise<void> {
  const store = new D1Store(env.DB);
  const summary = {
    cron,
    slotTime: slotTime.toISOString(),
    dispatched: [] as string[],
    alreadyDispatched: [] as string[],
    ticked: [] as Array<{ missionId: string; tick: number }>,
    skipped: [] as Array<{ missionId: string; reason: string }>,
    waitRemoved: [] as Array<{ partyId: string; removedCharacterId?: string }>,
    mcpLogPruned: 0,
    errors: [] as string[]
  };

  const readyParties = await store.listReadyParties();
  for (const party of readyParties) {
    const depRule = party.rule?.departureRule as string | undefined;
    if (depRule === 'manual_captain' || depRule === 'manual_by_leader') {
      continue;
    }
    try {
      const missionId = newMissionId();
      const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(missionId));
      const res = await stub.fetch(
        new Request('http://internal/__internal/dispatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ partyId: party.id, missionId })
        })
      );
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        alreadyDispatched?: boolean;
        missionId?: string;
        error?: string;
      } | null;
      if (res.ok && body?.success) {
        if (body.alreadyDispatched) summary.alreadyDispatched.push(body.missionId ?? party.id);
        else summary.dispatched.push(body.missionId ?? missionId);
      } else {
        summary.errors.push(`dispatch party=${party.id}: ${res.status} ${body?.error ?? 'unknown'}`);
      }
    } catch (err) {
      summary.errors.push(`dispatch party=${party.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const dueMissions = await store.listDueInProgressMissions(slotTime);
  for (const mission of dueMissions) {
    try {
      const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(mission.id));
      const res = await stub.fetch(
        new Request('http://internal/__internal/cron-tick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slotTime: slotTime.toISOString() })
        })
      );
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        skipped?: string;
        result?: { tick?: number };
        error?: string;
      } | null;
      if (res.ok && body?.success) {
        summary.ticked.push({ missionId: mission.id, tick: body.result?.tick ?? -1 });
      } else if (res.ok && body?.skipped) {
        summary.skipped.push({ missionId: mission.id, reason: body.skipped });
      } else {
        summary.errors.push(`tick mission=${mission.id}: ${res.status} ${body?.error ?? 'unknown'}`);
      }
    } catch (err) {
      summary.errors.push(`tick mission=${mission.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const waitingParties = await store.listPartiesWithActiveWait();
  for (const party of waitingParties) {
    try {
      const result = await store.checkLastMemberWaitTimeout(party.id, slotTime);
      if (result.timedOut) {
        summary.waitRemoved.push({ partyId: party.id, removedCharacterId: result.removedCharacterId });
      }
    } catch (err) {
      summary.errors.push(`wait party=${party.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // [STEP8] MCP 呼叫紀錄 90 天滾動刪除（設計決定 8 第 9 點；由第 7 步
  // Cron 順帶執行）。best-effort：失敗只記 errors，不影響派發本身。
  try {
    summary.mcpLogPruned = await pruneMcpCallLog(store, slotTime);
  } catch (err) {
    summary.errors.push(`mcp-log prune: ${err instanceof Error ? err.message : String(err)}`);
  }

  console.log(`[CRON] ${JSON.stringify(summary)}`);
}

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

// [STEP9] 密鑰讀取：只讀 env，未設定直接拋錯（呼叫端以 500 回應，
// 絕不以寫死值或空字串 fallback）。
function authSalt(env: Env): string {
  if (!env.AUTH_SALT) throw new Error('AUTH_SALT is not configured');
  return env.AUTH_SALT;
}

function authSecret(env: Env): string {
  if (!env.AUTH_SECRET) throw new Error('AUTH_SECRET is not configured');
  return env.AUTH_SECRET;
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
    if (!(await verifyPassword(password, user.passwordHash, authSalt(env)))) {
      logAudit('AUTH', user.id, 'LOGIN_FAILED', { reason: 'wrong_pwd' });
      return jsonResponse({ error: 'Unauthorized', message: '密碼錯誤。' }, 401, extraHeaders);
    }
    logAudit('AUTH', user.id, 'LOGIN_SUCCESS', { email: user.email });
    const rawCharacters = await store.getCharactersForUser(user.id);
    const characters = await hydrateCharactersStoryProgress(store, rawCharacters);
    const token = await generateAuthToken(user.id, authSecret(env));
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
    const user = await store.createUser(email, await hashPassword(password, authSalt(env)));
    logAudit('AUTH', user.id, 'REGISTER', { email: user.email });
    const token = await generateAuthToken(user.id, authSecret(env));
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
    const authHeader = request.headers.get('Authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifiedOwner = bearer ? await verifyAuthToken(bearer, authSecret(env)) : null;
    if (verifiedOwner) {
      return jsonResponse(
        { error: 'PERMISSION_DENIED', message: '觀戰模式唯讀，禁止覆寫角色存檔。' },
        403,
        extraHeaders
      );
    }
    const body = await readJsonBody(request);
    const character = body?.character as StoredCharacter | undefined;
    if (!character || !character.id) {
      return jsonResponse({ error: 'Invalid Data', message: '缺少角色資料或 ID。' }, 400, extraHeaders);
    }
    const existing = await store.getCharacterById(character.id);
    if (existing?.userId?.startsWith('agent_user_')) {
      return jsonResponse(
        { error: 'PERMISSION_DENIED', message: 'MUSE 角色禁止透過此端點覆寫，請使用 MCP 工具。' },
        403,
        extraHeaders
      );
    }
    if (existing) {
      // [STEP6] 出戰鎖定（AGENTS.md Rule 2.6；K 2026-12-11 10:21）：
      // 角色正在出委託時，只擋裝備／技能／屬性變更；其餘城鎮行動欄位
      //（背包、銀幣、信箱、劇情進度、位置等）不受影響。故以差異比對
      // 決定是否拒絕，而非整筆存檔一律擋下。
      // [STEP6 設計決定 8] 已按準備完成的成員同樣鎖定（ready＝快照、
      // 委託行動、隊伍分工已鎖定），錯誤碼改為 ACTION_LOCKED_PARTY_READY。
      const active = await store.findActiveMissionForCharacter(character.id);
      const readyParty = active ? undefined : await store.findReadyPartyForCharacter(character.id);
      const lock = active
        ? { error: 'ACTION_LOCKED_IN_MISSION', label: `正在出委託（${active.missionId}）`, id: active.missionId, idKey: 'missionId' as const }
        : readyParty
          ? { error: 'ACTION_LOCKED_PARTY_READY', label: `已按準備完成（隊伍 ${readyParty.partyId}），快照已鎖定`, id: readyParty.partyId, idKey: 'partyId' as const }
          : undefined;
      if (lock) {
        const changed: string[] = [];
        const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
        if (!same(character.equippedItems, existing.equippedItems)) changed.push('equippedItems');
        if (!same(character.equippedSkills, existing.equippedSkills)) changed.push('equippedSkills');
        if (!same(character.skillThresholds, existing.skillThresholds)) changed.push('skillThresholds');
        if (
          !same(
            (character as { formulaSlots?: unknown }).formulaSlots,
            (existing as { formulaSlots?: unknown }).formulaSlots
          )
        ) {
          changed.push('formulaSlots');
        }
        if (!same(character.attributes, existing.attributes)) changed.push('attributes');
        if (changed.length > 0) {
          return jsonResponse(
            {
              error: lock.error,
              message: `角色${lock.label}，以下變更已鎖定：${changed.join('、')}。`,
              lockedFields: changed,
              [lock.idKey]: lock.id
            },
            403,
            extraHeaders
          );
        }
      }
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
    const verified = await verifyAuthToken(token, authSecret(env));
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
    const ssoTicket = await store.createSsoTicket(user.id, targetCharId);
    logAudit('AUTH', user.id, 'ISSUE_SSO_TICKET', { characterId: targetCharId, ticket: ssoTicket });
    return jsonResponse({ success: true, ssoTicket }, 200, extraHeaders);
  }

  // 9. Consume Cross-End SSO Ticket (D1 持久化單次原子刪除)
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
    const result = await store.consumeSsoTicket(ssoTicket);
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
    const token = await generateAuthToken(user.id, authSecret(env));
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

  // 10. [STEP8] 主人申請 Muse token（認領 env VALID_AGENT_KEYS 其中一把
  // key；K 定案：Token 由主人自己申請，起步一主人一 Muse token）。
  // token 明文只在此時回傳一次，主人轉交給自己的 Muse；表內只存雜湊。
  if (method === 'POST' && path === '/api/auth/muse-token/apply') {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Unauthorized', message: '未提供有效認證憑證。' }, 401, extraHeaders);
    }
    const verified = await verifyAuthToken(authHeader.replace('Bearer ', '').trim(), authSecret(env));
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '憑證無效或已過期。' }, 401, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const token = (body as { token?: string }).token;
    if (!token) {
      return jsonResponse({ error: 'token is required', message: '請提供要認領的 Muse token。' }, 400, extraHeaders);
    }
    const validKeys = parseEnvCsv(env.VALID_AGENT_KEYS);
    const gmOwnerIds = parseEnvCsv(env.GM_OWNER_IDS);
    try {
      const { museId } = await claimMuseToken(store, verified.userId, token, validKeys, { gmOwnerIds });
      logAudit('AUTH', verified.userId, 'MUSE_TOKEN_CLAIMED', { museId });
      return jsonResponse(
        {
          success: true,
          museId,
          token,
          note: '此 token 只在此時顯示一次，請主人妥善轉交給自己的 Muse；遺失須由部署端更換 key 後重新申請。'
        },
        200,
        extraHeaders
      );
    } catch (e: any) {
      const code = (e as Error).message;
      if (code === 'TOKEN_NOT_IN_POOL') {
        return jsonResponse({ error: code, message: '此 token 不在可認領的 Muse token 池內。' }, 400, extraHeaders);
      }
      if (code === 'TOKEN_ALREADY_CLAIMED') {
        return jsonResponse({ error: code, message: '此 token 已被其他主人認領。' }, 409, extraHeaders);
      }
      if (code === 'MUSE_TOKEN_LIMIT_REACHED') {
        return jsonResponse({ error: code, message: '每主人最多一個 Muse token（配對 policy）。' }, 403, extraHeaders);
      }
      throw e;
    }
  }

  // 11. [STEP8] 主人查詢自己的 Muse 配對（只回 museId 與角色 id，
  // 絕不回 token 明文或雜湊）。
  if (method === 'GET' && path === '/api/auth/muse-token/status') {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Unauthorized', message: '未提供有效認證憑證。' }, 401, extraHeaders);
    }
    const verified = await verifyAuthToken(authHeader.replace('Bearer ', '').trim(), authSecret(env));
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '憑證無效或已過期。' }, 401, extraHeaders);
    }
    const pairings = await describeOwnerPairings(store, verified.userId);
    return jsonResponse({ success: true, pairings }, 200, extraHeaders);
  }

  // 12. [2026-12-31] 主人核發一次性刪角授權碼（15 分鐘有效、單次核銷），
  // 供自己配對之 Muse 以 game_act({ action: "delete_character", authCode }) 執行純歸零重練。
  if (method === 'POST' && path === '/api/auth/character-delete-grant') {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Unauthorized', message: '未提供有效認證憑證。' }, 401, extraHeaders);
    }
    const verified = await verifyAuthToken(authHeader.replace('Bearer ', '').trim(), authSecret(env));
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '憑證無效或已過期。' }, 401, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const characterId = typeof (body as { characterId?: unknown }).characterId === 'string'
      ? (body as { characterId: string }).characterId.trim()
      : '';
    if (!characterId) {
      return jsonResponse({ error: 'INVALID_ARGS', message: '請提供欲授權刪除之 characterId。' }, 400, extraHeaders);
    }
    const char = await store.getCharacterById(characterId);
    if (!char) {
      return jsonResponse({ error: 'NOT_FOUND', message: '找不到指定角色。' }, 404, extraHeaders);
    }
    const pairings = await store.getMusePairingsByOwner(verified.userId);
    const ownsChar =
      char.userId === verified.userId ||
      pairings.some((p) => p.characterId === char.id || p.id === char.userId);
    if (!ownsChar) {
      return jsonResponse({ error: 'FORBIDDEN', message: '僅可對自己帳號或配對 Muse 之角色核發刪角授權碼。' }, 403, extraHeaders);
    }
    const activeParty = await store.findActivePartyForCharacter(char.id);
    if (activeParty?.status === 'in_mission') {
      return jsonResponse(
        { error: 'CHARACTER_IN_MISSION', message: '角色正在委託進行中，請待結算完成後再核發刪角授權碼。' },
        409,
        extraHeaders
      );
    }
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const randBytes = crypto.getRandomValues(new Uint8Array(6));
    let suffix = '';
    for (const b of randBytes) suffix += alphabet[b % alphabet.length];
    const authCode = `DEL-${suffix}`;
    const codeHash = await sha256Hex(authCode);
    const expiresAt = Date.now() + 15 * 60 * 1000;
    (char as any).deleteGrant = { codeHash, expiresAt };
    await store.saveCharacter(char);
    logAudit('AUTH', verified.userId, 'CHARACTER_DELETE_GRANT_ISSUED', {
      characterId: char.id,
      expiresAt: new Date(expiresAt).toISOString()
    });
    return jsonResponse(
      {
        success: true,
        characterId: char.id,
        characterName: (char as any).playerName || char.name,
        authCode,
        expiresAt: new Date(expiresAt).toISOString(),
        ttlMinutes: 15,
        note: '請將此一次性授權碼交給你的 MUSE，呼叫 game_act({ action: "delete_character", authCode }) 即可刪除角色並重練（純歸零，不繼承經驗）。'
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
    // [STEP8] 建角構造抽至 server/character/characterFactory（與 MCP
    // game_create_character 共用同一份；欄位逐字相同）。
    const fullChar = buildFullCharacter({
      playerName,
      race: validRace,
      gender: gender as Gender,
      origin,
      userId
    });

    // [STEP4] Worker 沒有跨請求共用記憶體，不寫 inMemoryDb（db.characters）；
    // 執行期角色快取是第 6 步 Durable Objects 的範圍。
    await store.saveCharacter({ ...fullChar, userId } as unknown as StoredCharacter);

    logAudit('CHAR', fullChar.id, 'CREATE_CHARACTER', { name: fullChar.playerName, userId });
    return jsonResponse({ success: true, character: fullChar }, 200, extraHeaders);
  }

  // GET /api/spectate/feed - Owner-only live spectator feed & private Muse monologue
  if (method === 'GET' && path === '/api/spectate/feed') {
    const authHeader = request.headers.get('Authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = bearer ? await verifyAuthToken(bearer, authSecret(env)) : null;
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '請先以主人帳號權杖登入。' }, 401, extraHeaders);
    }
    const pairings = await store.getMusePairingsByOwner(verified.userId);
    const requestedCharId = url.searchParams.get('characterId')?.trim() || undefined;
    let targetChar: StoredCharacter | undefined;
    let matchedMuseId = '';
    if (requestedCharId) {
      const pairing = pairings.find((p) => p.characterId === requestedCharId);
      const candidate = await store.getCharacterById(requestedCharId);
      const isOwned = Boolean(pairing) || (candidate?.userId === verified.userId);
      if (!isOwned) {
        return jsonResponse({ error: 'Forbidden', message: '無權觀戰非本人配對之角色。' }, 403, extraHeaders);
      }
      targetChar = candidate;
      matchedMuseId = pairing?.id ?? candidate?.userId ?? '';
    } else {
      const pairedWithChar = pairings.find((p) => Boolean(p.characterId));
      if (pairedWithChar?.characterId) {
        targetChar = await store.getCharacterById(pairedWithChar.characterId);
        matchedMuseId = pairedWithChar.id;
      } else {
        const ownedChars = await store.getCharactersForUser(verified.userId);
        targetChar = ownedChars[0];
        matchedMuseId = targetChar?.userId ?? '';
      }
    }
    if (!targetChar) {
      return jsonResponse(
        {
          success: true,
          character: null,
          activeParty: null,
          activeMission: null,
          museNotes: '',
          recentActivity: [],
          questSummary: null,
          characterSnapshot: null,
          lastMissionReport: null
        },
        200,
        extraHeaders
      );
    }
    const feedPayload = await buildSpectatorFeedPayload(store, targetChar, matchedMuseId);
    return jsonResponse(feedPayload, 200, extraHeaders);
  }

  // GET /api/characters/user/:userId - Fetch all characters for user (owner auth required)
  if (method === 'GET' && path.startsWith('/api/characters/user/')) {
    const authHeader = request.headers.get('Authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = bearer ? await verifyAuthToken(bearer, authSecret(env)) : null;
    if (!verified) {
      return jsonResponse({ error: 'Unauthorized', message: '請先登入。' }, 401, extraHeaders);
    }
    const userId = decodeURIComponent(path.slice('/api/characters/user/'.length));
    if (verified.userId !== userId) {
      return jsonResponse({ error: 'Forbidden', message: '無權讀取其他帳號之角色資料。' }, 403, extraHeaders);
    }
    const rawChars = await store.getCharactersForUser(userId);
    const chars = await hydrateCharactersStoryProgress(store, rawChars);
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
      const [hydratedChar] = await hydrateCharactersStoryProgress(store, [char]);
      return jsonResponse({ character: hydratedChar }, 200, extraHeaders);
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
      // [STEP6] 出戰鎖定：技能門檻是技能設定，出委託期間一律凍結
      //（AGENTS.md Rule 2.6）。城鎮行動不受影響。
      // [STEP6 設計決定 8] 已按準備完成的成員同樣鎖定（ready＝快照已鎖定）。
      const active = await store.findActiveMissionForCharacter(charId);
      if (active) {
        return jsonResponse(
          {
            error: 'ACTION_LOCKED_IN_MISSION',
            message: `角色正在出委託（${active.missionId}），技能設定已鎖定。`,
            missionId: active.missionId
          },
          403,
          extraHeaders
        );
      }
      const readyParty = await store.findReadyPartyForCharacter(charId);
      if (readyParty) {
        return jsonResponse(
          {
            error: 'ACTION_LOCKED_PARTY_READY',
            message: `角色已按準備完成（隊伍 ${readyParty.partyId}），快照已鎖定，技能設定不可改。`,
            partyId: readyParty.partyId
          },
          403,
          extraHeaders
        );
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

// ---------------------------------------------------------------------------
// Step 5: remaining routes (D1-backed)
// Ported from src/server/routes/agentAuth.ts, gameData.ts, forum.ts,
// chat.ts, mission.ts, social.ts, telemetry.ts and src/server/index.ts
// (GET /api/story/status). Handler logic mirrors the Fastify originals;
// only the transport (Request/Response) and the store changed
// (fileDb/inMemoryDb/gameDataRepo -> D1Store + SEEDED_* static data).
// Deviations are marked [STEP5].
// ---------------------------------------------------------------------------

// [STEP5] BOARDS 逐字複製自 src/server/routes/forum.ts。不能直接 import
// 該檔：它在執行期 import fileDb（fs），會拖進 workerd bundle。
const BOARDS: Array<{
  id: string;
  name: string;
  isUnderground: boolean;
  subBoards?: Array<{ id: string; name: string }>;
}> = [
  {
    id: 'announcements',
    name: '官方公告',
    isUnderground: false,
    subBoards: [
      { id: 'sys_announcement', name: '系統公告' },
      { id: 'bug_report', name: '異常回報' },
      { id: 'wish_pool', name: '許願池' }
    ]
  },
  { id: 'main_story', name: '任務劇情', isUnderground: false },
  { id: 'skill_analysis', name: '技能解析', isUnderground: false },
  { id: 'commission_config', name: '委託配置', isUnderground: false },
  {
    id: 'base_commissions',
    name: '據點委託',
    isUnderground: false,
    subBoards: [
      { id: 'ankala_city', name: '聖都安迦羅' },
      { id: 'sios_oasis', name: '希歐司綠洲' },
      { id: 'qiluya_fortress', name: '森之城寨祈魯雅' }
    ]
  },
  { id: 'gear_items', name: '裝備道具', isUnderground: false },
  { id: 'character_lore', name: '人物角色', isUnderground: false },
  {
    id: 'party_commissions',
    name: '組隊委託',
    isUnderground: false,
    subBoards: [
      { id: 'recruit', name: '隊伍招募' },
      { id: 'incidents', name: '隨機事件' }
    ]
  },
  { id: 'clan_recruit', name: '氏族招募', isUnderground: false },
  { id: 'auction_bids', name: '拍賣競標', isUnderground: false },
  // [STEP8] 主人們的聊天版（K 定案：主人權杖發文限定在此版，固定暱稱
  // 「某某的主人」；MCP 無發文工具，REST 發文的權杖強制見 routeForum）。
  { id: 'owners_chat', name: '主人們的聊天版', isUnderground: false },
  { id: 'stir_underground', name: '斯提爾', isUnderground: true }
];

// --- Shared helpers ---

function charDisplayName(char: StoredCharacter): string {
  return char.playerName || (char as { name?: string }).name || '';
}

function charFlags(char: StoredCharacter): Record<string, unknown> {
  return ((char as unknown as { flags?: Record<string, unknown> }).flags ?? {}) as Record<string, unknown>;
}

/** social.ts findCharByIdOrHash：先按 id 查，否則掃全部角色比對 hashId。 */
async function findCharByIdOrHash(store: D1Store, idOrHash: string): Promise<StoredCharacter | undefined> {
  if (!idOrHash) return undefined;
  const byId = await store.getCharacterById(idOrHash);
  if (byId) return byId;
  const all = await store.getAllCharacters();
  return all.find((c) => (c as { hashId?: string }).hashId === idOrHash || c.id === idOrHash);
}

/** gameDataRepo 的靜態 Map 語意：id 與 canonicalId／legacyId／slug 皆為鍵，getAll* 回傳 values（含別名重複項）。 */
interface GameDataMaps {
  acts: Map<string, any>;
  regions: Map<string, any>;
  facilities: Map<string, any>;
  commissions: Map<string, any>;
  items: Map<string, any>;
  skills: Map<string, any>;
  mails: Map<string, any>;
}

let gameDataMaps: GameDataMaps | null = null;

function buildGameDataMaps(): GameDataMaps {
  if (gameDataMaps) return gameDataMaps;
  const acts = new Map<string, any>();
  for (const a of SEEDED_QUEST_ACTS as any[]) acts.set(a.id, a);
  const regions = new Map<string, any>();
  for (const r of SEEDED_REGIONS as any[]) regions.set(r.id, r);
  const facilities = new Map<string, any>();
  for (const f of SEEDED_FACILITIES as any[]) facilities.set(f.id, f);
  const commissions = new Map<string, any>();
  for (const c of SEEDED_COMMISSIONS as any[]) commissions.set(c.id, c);
  const items = new Map<string, any>();
  for (const i of SEEDED_ITEMS as any[]) {
    items.set(i.id, i);
    if (i.canonicalId) items.set(i.canonicalId, i);
  }
  const skills = new Map<string, any>();
  for (const s of SEEDED_SKILLS as any[]) {
    skills.set(s.id, s);
    if (s.legacyId) skills.set(s.legacyId, s);
  }
  const mails = new Map<string, any>();
  for (const m of SEEDED_MAILS as any[]) {
    mails.set(m.id, m);
    if (m.canonicalId) mails.set(m.canonicalId, m);
    if (m.slug) mails.set(m.slug, m);
  }
  gameDataMaps = { acts, regions, facilities, commissions, items, skills, mails };
  return gameDataMaps;
}

/** Character.extraJson 內的背包（InventoryItemRecord 形狀，見 repository.ts）。 */
interface InventoryItemRecord {
  id: string;
  characterId: string;
  itemId: string;
  quantity: number;
  isEquipped: boolean;
  equippedSlot: string | null;
  item: any;
}

function getCharacterInventory(char: StoredCharacter): InventoryItemRecord[] {
  const inv = (char as { inventory?: unknown }).inventory;
  return Array.isArray(inv) ? (inv as InventoryItemRecord[]) : [];
}

/** repository.addItemToInventory：同 itemId 且未裝備者合併數量，否則新增一筆；寫回角色 extraJson。 */
async function addItemToCharacterInventory(
  store: D1Store,
  char: StoredCharacter,
  itemId: string,
  quantity: number
): Promise<InventoryItemRecord> {
  const maps = buildGameDataMaps();
  const itemDef = maps.items.get(itemId);
  if (!itemDef) throw new Error(`Item ${itemId} not found`);
  const inv = getCharacterInventory(char);
  const existing = inv.find((i) => (i.itemId === itemId || i.itemId === itemDef.id) && !i.isEquipped);
  if (existing) {
    existing.quantity += quantity;
    await store.saveCharacter(char);
    return existing;
  }
  const record: InventoryItemRecord = {
    id: `inv_${itemId}_${Date.now()}`,
    characterId: char.id,
    itemId,
    quantity,
    isEquipped: false,
    equippedSlot: null,
    item: itemDef
  };
  inv.push(record);
  (char as { inventory?: unknown }).inventory = inv;
  await store.saveCharacter(char);
  return record;
}

// --- agentAuth: POST /api/auth/agent-login ---

async function routeAgentAuth(
  request: Request,
  env: Env,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const url = new URL(request.url);
  if (request.method !== 'POST' || url.pathname !== '/api/auth/agent-login') return null;
  const body = await readJsonBody(request);
  const apiKey = body?.apiKey as string | undefined;
  const modelName = body?.modelName as string | undefined;
  // [STEP5] Fastify 版在 NODE_ENV=test 時預設三把示範金鑰；Worker 沒有
  // test 模式，金鑰只吃 env.VALID_AGENT_KEYS（部署時以 secret 設定）。
  // 未設定時任何金鑰皆 401；示範金鑰絕不寫死進程式碼。
  const validKeys = new Set(
    (env.VALID_AGENT_KEYS ?? '')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
  );
  if (!apiKey || !validKeys.has(apiKey)) {
    return jsonResponse({ error: '無效的 Agent 開發者金鑰 (AGENT_KEY)' }, 401, extraHeaders);
  }
  const agentUserId = `agent_user_${apiKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  const token = `agent_jwt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return jsonResponse(
    {
      success: true,
      token,
      user: {
        id: agentUserId,
        isAgent: true,
        modelName: modelName || 'Autonomous-Agent',
        characterIds: []
      }
    },
    200,
    extraHeaders
  );
}

// --- telemetry: POST /api/telemetry/error ---

async function routeTelemetry(
  request: Request,
  env: Env,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const url = new URL(request.url);
  if (request.method !== 'POST' || url.pathname !== '/api/telemetry/error') return null;
  // [STEP5] Fastify 版以 fs.appendFileSync 寫 data/logs/client_errors.log；
  // Worker 無檔案系統，改以 console.log 保留同等內容（Workers Logs 可查），
  // 是否寫入 D1 telemetry 表由第 5／6 步決定（同 auditLogger 的處理）。
  const body = (await readJsonBody(request)) ?? {};
  console.log(`[TELEMETRY] ${JSON.stringify({ timestamp: new Date().toISOString(), ...body })}`);
  return jsonResponse({ success: true }, 200, extraHeaders);
}

// --- mcp: POST /mcp + GET /mcp (src/server/mcp/) ---
//
// [STEP8] MCP 接實線：JSON-RPC 2.0 搬進 Worker（沿用現有傳輸格式——
// POST JSON-RPC，無真實 SSE）。身分由 Bearer token 解析（見
// server/mcp/identity.ts）：env VALID_AGENT_KEYS 內的 key＝Muse token
//（可玩）；email 登入權杖＝主人（唯讀觀戰）；其餘／無權杖＝anonymous，
// 除 game_auth 外一律拒絕。舊 TAGAZE_ADMIN_TOKEN／admin_tester 字面
// 比對已刪除。
// tools/call 執行後寫 MCP 呼叫紀錄（維運專用，90 天滾動，見 mcpLog.ts）；
// 紀錄寫入失敗不影響工具回應。

async function routeMcp(
  request: Request,
  env: Env,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== '/mcp') return null;
  if (request.method === 'GET') {
    return jsonResponse(mcpInfoResponse(), 200, extraHeaders);
  }
  if (request.method !== 'POST') return null;
  const store = new D1Store(env.DB);
  const body = await readJsonBody(request);
  const validKeys = parseEnvCsv(env.VALID_AGENT_KEYS);
  const gmOwnerIds = parseEnvCsv(env.GM_OWNER_IDS);
  const caller = await resolveMcpCaller(request.headers.get('Authorization'), {
    validAgentKeys: validKeys,
    store,
    verifyOwnerToken: (token) => verifyAuthToken(token, authSecret(env))
  });
  const deps: McpExecutorDeps = {
    store,
    rateLimiter: mcpRateLimiter,
    rateLimitConfig: { limit: 60, windowMs: 60_000 },
    authSalt: authSalt(env),
    authSecret: authSecret(env),
    gmOwnerIds,
    requireMusePairing: env.REQUIRE_MUSE_PAIRING !== 'false',
    boards: BOARDS,
    sendChat: async ({ channelId, senderId, senderName, content }) => {
      const result = postChatMessage(
        channelId as any,
        senderId,
        senderName,
        content,
        chatRateTracker
      );
      chatRateTracker = result.updatedTracker;
      const record: ChatMessageRecord = {
        id: result.message.id,
        channelId: result.message.channelId,
        senderId: result.message.senderId,
        senderName: result.message.senderName,
        content: result.message.content,
        timestamp: result.message.timestamp
      };
      await store.addChatMessage(record);
      await notifyChatHubBroadcast(env, record);
      return { message: result.message };
    }
  };
  const { status, body: resBody } = await handleMcpJsonRpc(body, caller, deps);
  const rpcBody = body as { method?: string; params?: { name?: string; arguments?: unknown } } | null;
  if (rpcBody?.method === 'tools/call' && rpcBody.params?.name) {
    const result = (resBody as { result?: { content?: Array<{ text?: string }>; isError?: boolean } }).result;
    const text = result?.content?.[0]?.text ?? JSON.stringify(result ?? {});
    await logMcpCall(
      store,
      buildMcpCallLogEntry(rpcBody.params.name, rpcBody.params.arguments ?? {}, caller, text, Boolean(result?.isError))
    );
  }
  return jsonResponse(resBody, status, extraHeaders);
}

// --- gameData: 20 endpoints (src/server/routes/gameData.ts) ---
//
// 靜態讀取走 SEEDED_*（buildGameDataMaps，含別名鍵）；每角色可變狀態
// 走 D1：完成章節／習得技能／種子信狀態用既有表（見 D1Store），背包與
// 支線進度走 Character.extraJson（inventory／sideQuests 鍵）。

async function routeGameData(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  if (!path.startsWith('/api/game/')) return null;
  const store = new D1Store(env.DB);
  const maps = buildGameDataMaps();
  const segments = path.split('/').filter(Boolean); // ['api','game',...]

  // GET /api/game/races
  if (method === 'GET' && path === '/api/game/races') {
    return jsonResponse(
      {
        success: true,
        count: Object.keys(RACE_PROFILES).length,
        races: Object.entries(RACE_PROFILES).map(([key, profile]) => ({
          id: key,
          name: profile.name,
          description: profile.description,
          baseAttributes: profile.baseAttributes,
          proficiencyBonus: profile.proficiencyBonus,
          proficiencyCategory: profile.proficiencyCategory,
          chapter3SkillDirection: profile.chapter3SkillDirection
        }))
      },
      200,
      extraHeaders
    );
  }

  // GET /api/game/origins
  if (method === 'GET' && path === '/api/game/origins') {
    return jsonResponse(
      {
        success: true,
        count: Object.keys(ORIGIN_PROFILES).length,
        origins: Object.entries(ORIGIN_PROFILES).map(([key, profile]) => ({
          id: key,
          name: profile.name,
          openingNarrative: profile.openingNarrative
        }))
      },
      200,
      extraHeaders
    );
  }

  // GET /api/game/affordances?location=&actId=
  if (method === 'GET' && path === '/api/game/affordances') {
    const location = url.searchParams.get('location') || 'ankala_city';
    return jsonResponse(
      {
        success: true,
        currentLocation: location,
        semanticDescription: '你正身處於安迦羅聖都。此地為浩劫後最後的城邦要塞，分為上城區、下城區與城郊暗渠。',
        availableActions: [
          { action: 'visit_facility', target: 'blacksmith', label: '前往中央鍛造鋪', purpose: '由鍛造大師佛卡主持，提供裝備修理、重鑄強化與防具鍛造服事。' },
          { action: 'visit_facility', target: 'tavern', label: '前往公會酒館', purpose: '多多羅會長常駐之地，冒險者聚集交流、組隊招募與接洽公會委託。' },
          { action: 'visit_facility', target: 'training_ground', label: '前往衛隊訓練場', purpose: '城門衛兵與戰技導師駐守，可消耗經驗與銀幣研習各職業專屬戰技。' },
          { action: 'visit_facility', target: 'infirmary', label: '前往醫務所', purpose: '軍醫希魯魯與護理長貝加照看病患，求取解酒藥劑與生命治癒泉源。' },
          { action: 'read_bbs', endpoint: '/api/forum/boards', label: '閱讀公會看板', purpose: '瀏覽聖都情報公告、拍賣行競標與其他冒險者的留言（僅供閱讀）。' },
          { action: 'chat_irc', endpoint: '/api/chat/messages', label: '公開頻道路由發言', purpose: '與線上其他冒險者即時交流心得與戰術（冷卻時間 3 秒）。' }
        ]
      },
      200,
      extraHeaders
    );
  }

  // POST /api/game/action (semantic scoped action gate)
  if (method === 'POST' && path === '/api/game/action') {
    const body = (await readJsonBody(request)) ?? {};
    const action = (body.action as string | undefined) ?? '';
    const allowedActions = [
      'tab:story', 'tab:action', 'tab:party', 'tab:forum',
      'facility:blacksmith', 'facility:tavern', 'facility:training_ground', 'facility:infirmary',
      'choose:1', 'choose:2'
    ];
    // [STEP5] Fastify 版以 createActionGateMiddleware 作 preHandler；Worker
    // 無 Fastify reply，直接呼叫同一 domain 函式 checkActionAffordance，
    // 拒絕時回同一 403 payload（含 formatCompressedViewport 的 viewport）。
    const gateRes = checkActionAffordance(action, allowedActions);
    if (!gateRes.allowed) {
      return jsonResponse(
        {
          error: 'ACTION_NOT_AFFORDED',
          message: '[拒絕] 當前狀態無法執行該操作。',
          viewport: formatCompressedViewport({
            statusText: `冒險者: ${(body.characterId as string | undefined) || '預設'} | 狀態正常`,
            locationText: '聖都安迦羅 - 中央廣場',
            dialogueText: '無對話',
            ircLines: [],
            actionList: allowedActions
          })
        },
        403,
        extraHeaders
      );
    }
    return jsonResponse(
      { success: true, action, message: `[ACTION_EXECUTED] 動作 ${action} 執行完成。` },
      200,
      extraHeaders
    );
  }

  // GET /api/game/acts
  if (method === 'GET' && path === '/api/game/acts') {
    const acts = Array.from(maps.acts.values());
    return jsonResponse({ success: true, count: acts.length, acts }, 200, extraHeaders);
  }

  // GET /api/game/acts/:actId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'acts') {
    const act = maps.acts.get(decodeURIComponent(segments[3]));
    if (!act) return jsonResponse({ success: false, message: 'Act not found' }, 404, extraHeaders);
    return jsonResponse({ success: true, act }, 200, extraHeaders);
  }

  // POST /api/game/acts/complete
  if (method === 'POST' && path === '/api/game/acts/complete') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    const actId = body?.actId as string | undefined;
    if (!characterId || !actId) {
      return jsonResponse({ success: false, message: 'Missing characterId or actId' }, 400, extraHeaders);
    }
    const completed = await store.markActCompleted(characterId, actId);
    // repository.markActCompleted：完成序章（act_10000_05）時寄公會祝賀信 ML00003。
    if (actId === 'act_10000_05') {
      await store.sendMailToCharacter(characterId, 'ML00003');
    }
    return jsonResponse({ success: true, completedActs: completed }, 200, extraHeaders);
  }

  // GET /api/game/regions
  if (method === 'GET' && path === '/api/game/regions') {
    const regions = Array.from(maps.regions.values());
    return jsonResponse({ success: true, count: regions.length, regions }, 200, extraHeaders);
  }

  // GET /api/game/regions/:regionId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'regions') {
    const region = maps.regions.get(decodeURIComponent(segments[3]));
    if (!region) return jsonResponse({ success: false, message: 'Region not found' }, 404, extraHeaders);
    return jsonResponse({ success: true, region }, 200, extraHeaders);
  }

  // GET /api/game/facilities?regionId=
  if (method === 'GET' && path === '/api/game/facilities') {
    const regionId = url.searchParams.get('regionId') || undefined;
    const all = Array.from(maps.facilities.values());
    const facilities = regionId ? all.filter((f) => f.regionId === regionId) : all;
    return jsonResponse({ success: true, count: facilities.length, facilities }, 200, extraHeaders);
  }

  // GET /api/game/commissions?regionId=
  if (method === 'GET' && path === '/api/game/commissions') {
    const regionId = url.searchParams.get('regionId') || undefined;
    const all = Array.from(maps.commissions.values());
    const commissions = regionId ? all.filter((c) => c.regionId === regionId) : all;
    return jsonResponse({ success: true, count: commissions.length, commissions }, 200, extraHeaders);
  }

  // GET /api/game/items
  if (method === 'GET' && path === '/api/game/items') {
    const items = Array.from(maps.items.values());
    return jsonResponse({ success: true, count: items.length, items }, 200, extraHeaders);
  }

  // GET /api/game/inventory/:characterId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'inventory') {
    const char = await store.getCharacterById(decodeURIComponent(segments[3]));
    // [STEP5] Fastify 版 repo 對任何 characterId 都回空背包（不查角色存在）；
    // Worker 的背包存在角色 extraJson，角色不存在時同樣回空陣列。
    const inventory = char ? getCharacterInventory(char) : [];
    return jsonResponse({ success: true, count: inventory.length, inventory }, 200, extraHeaders);
  }

  // POST /api/game/shop/buy
  if (method === 'POST' && path === '/api/game/shop/buy') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    const itemId = body?.itemId as string | undefined;
    const quantity = (body?.quantity as number | undefined) ?? 1;
    if (!characterId || !itemId) {
      return jsonResponse({ success: false, message: 'Missing parameters' }, 400, extraHeaders);
    }
    const item = maps.items.get(itemId);
    if (!item) return jsonResponse({ success: false, message: `[系統] 找不到 [${itemId}]。` }, 404, extraHeaders);
    const char = await store.getCharacterById(characterId);
    // [STEP5] Fastify 版 repo 不查角色存在；Worker 的背包存在角色列上，
    // 角色不存在無法持久化，故 404（偏差，見回報）。
    if (!char) return jsonResponse({ success: false, message: '角色不存在。' }, 404, extraHeaders);
    // [STEP5] 注意：Fastify 版買物不扣銀幣、不檢查餘額，只回 totalPrice；
    // 此處忠實移植，不扣款。
    const record = await addItemToCharacterInventory(store, char, itemId, quantity);
    return jsonResponse({ success: true, boughtItem: record, totalPrice: item.priceSilver * quantity }, 200, extraHeaders);
  }

  // GET /api/game/skills
  if (method === 'GET' && path === '/api/game/skills') {
    const skills = Array.from(maps.skills.values());
    return jsonResponse({ success: true, count: skills.length, skills }, 200, extraHeaders);
  }

  // POST /api/game/skills/train
  if (method === 'POST' && path === '/api/game/skills/train') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    const skillId = body?.skillId as string | undefined;
    if (!characterId || !skillId) {
      return jsonResponse({ success: false, message: 'Missing parameters' }, 400, extraHeaders);
    }
    const skill = maps.skills.get(skillId);
    if (!skill) return jsonResponse({ success: false, message: '技能不存在' }, 200, extraHeaders);
    await store.addLearnedSkill(characterId, skillId);
    return jsonResponse({ success: true, message: `成功習得【${skill.name}】！` }, 200, extraHeaders);
  }

  // GET /api/game/sidequests/:characterId/:questId
  if (method === 'GET' && segments.length === 5 && segments[2] === 'sidequests') {
    const char = await store.getCharacterById(decodeURIComponent(segments[3]));
    const questId = decodeURIComponent(segments[4]);
    const sideQuests = ((char as unknown as { sideQuests?: Record<string, any> } | null)?.sideQuests ?? {}) as Record<string, any>;
    return jsonResponse({ success: true, progress: sideQuests[questId] ?? null }, 200, extraHeaders);
  }

  // POST /api/game/sidequests/advance
  if (method === 'POST' && path === '/api/game/sidequests/advance') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    const questId = body?.questId as string | undefined;
    const nextStage = body?.nextStage as number | undefined;
    const variables = (body?.variables as Record<string, any> | undefined) ?? {};
    if (!characterId || !questId) {
      return jsonResponse({ success: false, message: 'Missing parameters' }, 400, extraHeaders);
    }
    const char = await store.getCharacterById(characterId);
    // [STEP5] Fastify 版 repo 不查角色存在；Worker 的支線進度存在角色
    // extraJson，角色不存在無法持久化，故 404（偏差，見回報）。
    if (!char) return jsonResponse({ success: false, message: '角色不存在。' }, 404, extraHeaders);
    const sideQuests = (((char as unknown as { sideQuests?: Record<string, any> }).sideQuests ?? {}) as Record<string, any>);
    const currentProg = sideQuests[questId] || {
      characterId,
      questId,
      currentStage: 0,
      isCompleted: false,
      isPaused: false,
      status: 'ACTIVE',
      completedMilestones: [],
      variables: {},
      updatedAt: Date.now()
    };
    currentProg.currentStage = nextStage;
    currentProg.variables = { ...currentProg.variables, ...variables };
    currentProg.updatedAt = Date.now();
    sideQuests[questId] = currentProg;
    (char as unknown as { sideQuests?: Record<string, any> }).sideQuests = sideQuests;
    await store.saveCharacter(char);
    return jsonResponse({ success: true, progress: currentProg }, 200, extraHeaders);
  }

  // GET /api/game/mails/:characterId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'mails') {
    const characterId = decodeURIComponent(segments[3]);
    const mails = await buildGameMailList(store, characterId);
    return jsonResponse({ success: true, count: mails.length, mails }, 200, extraHeaders);
  }

  // POST /api/game/mails/claim
  if (method === 'POST' && path === '/api/game/mails/claim') {
    const body = await readJsonBody(request);
    const characterId = body?.characterId as string | undefined;
    const mailId = body?.mailId as string | undefined;
    if (!characterId || !mailId) {
      return jsonResponse({ success: false, message: 'Missing characterId or mailId' }, 400, extraHeaders);
    }
    const mails = await buildGameMailList(store, characterId);
    const target = mails.find(
      (m) => m.mailId === mailId || (m.mail as any)?.slug === mailId || m.mail?.canonicalId === mailId || m.id === mailId
    );
    if (!target || target.isClaimed) {
      return jsonResponse({ success: false, message: '[信箱] 信件不存在或附件已領取。' }, 400, extraHeaders);
    }
    // 標記已領：StoredMail 走 StoredMail 表；種子系統信走 UserMail 表。
    const storedMails = await store.getMailsForCharacter(characterId);
    const stored = storedMails.find((m) => m.id === target.id);
    if (stored) {
      stored.isClaimed = true;
      stored.isRead = true;
      await store.updateMail(stored);
    } else {
      await store.markUserMailClaimed(characterId, target.mailId);
    }
    // [STEP5] Fastify 版只把附件物品加入背包，不把 rewardSilver 記入角色
    // 銀幣；此處忠實移植，不加銀幣。
    const items: string[] = [];
    const char = await store.getCharacterById(characterId);
    for (const itemId of target.mail.rewardItemIds ?? []) {
      if (char) {
        try {
          await addItemToCharacterInventory(store, char, itemId, 1);
        } catch {
          // repository.claimMailReward 在物品不存在時會 throw；此處沿用
          // Fastify 行為的反向寬容：未知附件物品跳過，不讓領取失敗。
        }
      }
      items.push(itemId);
    }
    return jsonResponse({ success: true, rewardSilver: target.mail.rewardSilver, rewardItems: items }, 200, extraHeaders);
  }

  return null;
}

/**
 * repository.getMailsForCharacter 的合併語意：
 * - 種子系統信（UserMail 列；ML00001 新人信為預設，尚無列時現場合成）；
 * - fileDb 信件（StoredMail 列）以 unshift 逐一插到列表前端——
 *   迭代順序為新到舊、逐一 unshift 的結果是最舊的在最前，故此處
 *   反轉 StoredMail 的新到舊排序後接在種子信之前。
 * 回傳的 UserMailRecord 形狀與 repository.ts 一致。
 */
async function buildGameMailList(
  store: D1Store,
  characterId: string
): Promise<Array<{ id: string; characterId: string; mailId: string; isRead: boolean; isClaimed: boolean; claimedAt: string | null; mail: MasterMail }>> {
  const userMails: UserMailRow[] = await store.getUserMails(characterId);
  const list: Array<{ id: string; characterId: string; mailId: string; isRead: boolean; isClaimed: boolean; claimedAt: string | null; mail: MasterMail }> = [];
  const ml00001 = findMasterMail('ML00001');
  const hasDefault = userMails.some((m) => m.mailId === 'ML00001');
  if (!hasDefault && ml00001) {
    list.push({
      id: `umail_01_${characterId}`,
      characterId,
      mailId: 'ML00001',
      isRead: false,
      isClaimed: false,
      claimedAt: null,
      mail: ml00001
    });
  }
  for (const um of userMails) {
    const def = findMasterMail(um.mailId);
    if (!def) continue;
    list.push({
      id: um.id,
      characterId: um.characterId,
      mailId: um.mailId,
      isRead: um.isRead,
      isClaimed: um.isClaimed,
      claimedAt: um.claimedAt,
      mail: def
    });
  }
  const storedMails = await store.getMailsForCharacter(characterId);
  const storedMapped = storedMails.map((fm) => ({
    id: fm.id,
    characterId: fm.characterId,
    mailId: fm.id,
    isRead: fm.isRead,
    isClaimed: fm.isClaimed,
    claimedAt: fm.isClaimed ? fm.createdAt : null,
    mail: {
      id: fm.id,
      canonicalId: fm.id,
      slug: fm.id,
      title: fm.title,
      subject: fm.title,
      sender: '公會拍賣所',
      recipient: '冒險者',
      category: 'SYSTEM',
      content: fm.content,
      attachedItemId: fm.rewardItemId,
      rewardItemIds: fm.rewardItemId ? [fm.rewardItemId] : [],
      rewardSilver: fm.rewardSilver || 0,
      isClaimable: Boolean(fm.rewardSilver || fm.rewardItemId)
    } as unknown as MasterMail
  }));
  // 見上方註解：逐一 unshift 的結果是 StoredMail 最舊者在最前。
  return [...storedMapped.reverse(), ...list];
}

// --- forum: 12 endpoints (src/server/routes/forum.ts) ---
//
// 論壇與冒險走同一個 D1 binding（K 已確認；「同步運作」指共用同一個
// store 和角色身份，不是冒險自動發文到論壇——本步不加任何自動發文邏輯）。
// [STEP5] 注意：拍賣出價→鎖定銀幣→結算在 Fastify 是單一行程內的循序
// 寫入；Worker 多 isolate 下併發出價可能交錯（見範圍調查第 7 節不確定
// 點 2）。本步忠實移植循序邏輯，不回假成功；序列化需第 6 步 DO 或
// D1 batch 處理，見回報。

type ForumCaller =
  | { kind: 'owner'; userId: string }
  | { kind: 'muse'; museId: string; characterId?: string }
  | null;

async function resolveForumCaller(request: Request, env: Env, store: D1Store): Promise<ForumCaller> {
  const validAgentKeys = (env.VALID_AGENT_KEYS ?? '').split(',').map((k) => k.trim()).filter(Boolean);
  const caller = await resolveMcpCaller(request.headers.get('Authorization'), {
    validAgentKeys,
    store,
    verifyOwnerToken: (token) => verifyAuthToken(token, authSecret(env))
  });
  if (caller.role === 'owner' && caller.ownerUserId) return { kind: 'owner', userId: caller.ownerUserId };
  if (caller.role === 'muse' && caller.museId) return { kind: 'muse', museId: caller.museId, characterId: caller.characterId };
  return null;
}

interface ForumViewerContext {
  caller: ForumCaller;
  isOwner: boolean;
  character?: StoredCharacter;
  completedActs: string[];
  hasStirKey: boolean;
}

const MAX_FORUM_REPLIES_PER_CHAR_PER_POST = 20;

async function resolveMuseOwnCharacter(
  caller: Extract<NonNullable<ForumCaller>, { kind: 'muse' }>,
  store: D1Store
): Promise<StoredCharacter | undefined> {
  if (caller.characterId) {
    const c = await store.getCharacterById(caller.characterId);
    if (c && (c.userId === caller.museId || c.id === caller.characterId)) {
      return c;
    }
  }
  const ownChars = await store.getCharactersForUser(caller.museId);
  return ownChars[0];
}

async function resolveForumViewer(
  request: Request,
  env: Env,
  store: D1Store
): Promise<ForumViewerContext> {
  let caller: ForumCaller = null;
  try {
    caller = await resolveForumCaller(request, env, store);
  } catch {
    caller = null;
  }
  if (!caller) {
    return { caller: null, isOwner: false, completedActs: [], hasStirKey: false };
  }
  if (caller.kind === 'owner') {
    const pairings = await store.getMusePairingsByOwner(caller.userId);
    const ownChars = await store.getCharactersForUser(caller.userId);
    const seenCharIds = new Set<string>();
    const completedSet = new Set<string>();
    let hasStirKey = false;

    const inspectChar = async (ch: StoredCharacter | undefined) => {
      if (!ch || seenCharIds.has(ch.id)) return;
      seenCharIds.add(ch.id);
      const fl = charFlags(ch);
      if (fl.stir_secret_unlocked || fl.pigeon_hideout_unlocked) {
        hasStirKey = true;
      }
      const acts = await store.getCompletedActs(ch.id);
      for (const actId of acts) completedSet.add(actId);
    };

    for (const p of pairings) {
      if (!p.characterId) continue;
      await inspectChar(await store.getCharacterById(p.characterId));
    }
    for (const ch of ownChars) {
      await inspectChar(ch);
    }
    return { caller, isOwner: true, completedActs: Array.from(completedSet), hasStirKey };
  }
  const char = await resolveMuseOwnCharacter(caller, store);
  if (!char) {
    return { caller, isOwner: false, completedActs: [], hasStirKey: false };
  }
  const completedActs = await store.getCompletedActs(char.id);
  const fl = charFlags(char);
  const hasStirKey = Boolean(fl.stir_secret_unlocked || fl.pigeon_hideout_unlocked);
  return { caller, isOwner: false, character: char, completedActs, hasStirKey };
}

async function resolveForumAuthorStrict(
  viewer: ForumViewerContext,
  boardId: string,
  requestedAuthorId: string | undefined,
  extraHeaders: Record<string, string>
): Promise<{ error: Response } | { authorId: string; authorName: string; character?: StoredCharacter }> {
  const caller = viewer.caller;
  if (!caller) {
    return { error: authRequiredResponse(extraHeaders) };
  }
  if (caller.kind === 'owner') {
    if (boardId !== 'owners_chat') {
      return {
        error: jsonResponse(
          { error: 'PERMISSION_DENIED', message: '主人權杖僅限在「主人們的聊天版」操作。' },
          403,
          extraHeaders
        )
      };
    }
    return { authorId: `owner_${caller.userId}`, authorName: '某某的主人' };
  }
  if (boardId === 'owners_chat') {
    return {
      error: jsonResponse(
        { error: 'PERMISSION_DENIED', message: '主人交流板僅限主人身分操作。' },
        403,
        extraHeaders
      )
    };
  }
  const char = viewer.character;
  if (!char) {
    return {
      error: jsonResponse(
        { error: 'NO_CHARACTER', message: '尚未建角，無法於論壇發文、回覆或投票。' },
        403,
        extraHeaders
      )
    };
  }
  if (requestedAuthorId && requestedAuthorId !== char.id) {
    return {
      error: jsonResponse(
        { error: 'PERMISSION_DENIED', message: '不可冒用他人角色身分操作論壇。' },
        403,
        extraHeaders
      )
    };
  }
  return { authorId: char.id, authorName: charDisplayName(char), character: char };
}

function authRequiredResponse(extraHeaders: Record<string, string>): Response {
  return jsonResponse({ error: 'AUTH_REQUIRED', message: '請先登入。' }, 401, extraHeaders);
}

async function routeGmAdmin(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  if (!path.startsWith('/api/admin/gm/')) return null;

  const gmOwnerIds = parseEnvCsv(env.GM_OWNER_IDS);
  if (gmOwnerIds.length === 0) {
    return jsonResponse(
      { error: 'GM_NOT_CONFIGURED', message: '未設定 GM_OWNER_IDS，GM 干預端點已關閉。' },
      503,
      extraHeaders
    );
  }

  const authHeader = request.headers.get('Authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!bearer) {
    return jsonResponse({ error: 'UNAUTHORIZED', message: '請提供 GM 主人 Bearer Token。' }, 401, extraHeaders);
  }
  const verified = await verifyAuthToken(bearer, authSecret(env));
  if (!verified) {
    return jsonResponse({ error: 'UNAUTHORIZED', message: '憑證無效或已過期。' }, 401, extraHeaders);
  }
  if (!gmOwnerIds.includes(verified.userId)) {
    return jsonResponse({ error: 'FORBIDDEN', message: '此帳號不在 GM_OWNER_IDS 白名單內。' }, 403, extraHeaders);
  }

  const store = new D1Store(env.DB);
  const method = request.method;

  // GET /api/admin/gm/characters(?q=...)
  if (method === 'GET' && path === '/api/admin/gm/characters') {
    const q = url.searchParams.get('q') ?? undefined;
    const data = await listCharactersForGm(store, q);
    return jsonResponse({ success: true, ...data }, 200, extraHeaders);
  }

  const charMatch = path.match(/^\/api\/admin\/gm\/characters\/([^/]+)$/);
  if (charMatch) {
    const charId = decodeURIComponent(charMatch[1]);
    // GET /api/admin/gm/characters/:id
    if (method === 'GET') {
      const data = await inspectCharacterForGm(store, charId);
      if (!data) return jsonResponse({ error: 'NOT_FOUND', message: '角色不存在。' }, 404, extraHeaders);
      return jsonResponse({ success: true, ...data }, 200, extraHeaders);
    }
    // PATCH /api/admin/gm/characters/:id
    if (method === 'PATCH') {
      const body = (await readJsonBody(request)) as GmCharacterPatch | null;
      if (!body || typeof body !== 'object') {
        return jsonResponse({ error: 'INVALID_BODY', message: '請提供有效的 JSON 修正內容。' }, 400, extraHeaders);
      }
      const result = await patchCharacterForGm(store, charId, body);
      if (!result) return jsonResponse({ error: 'NOT_FOUND', message: '角色不存在。' }, 404, extraHeaders);
      logAudit('GM_ADMIN', verified.userId, 'PATCH_CHARACTER', {
        targetCharacterId: charId,
        appliedFields: result.appliedFields.join(','),
        partyAction: result.partyAction ?? 'none'
      });
      return jsonResponse({ success: true, ...result }, 200, extraHeaders);
    }
    // DELETE /api/admin/gm/characters/:id
    if (method === 'DELETE') {
      const result = await deleteCharacterForGm(store, charId);
      if (!result) return jsonResponse({ error: 'NOT_FOUND', message: '角色不存在。' }, 404, extraHeaders);
      logAudit('GM_ADMIN', verified.userId, 'DELETE_CHARACTER', {
        deletedCharacterId: result.deletedCharacterId,
        unboundMuseId: result.unboundMuseId ?? 'none',
        partyAction: result.partyAction ?? 'none'
      });
      return jsonResponse({ success: true, ...result }, 200, extraHeaders);
    }
  }

  // POST /api/admin/gm/characters/:id/mail
  const mailMatch = path.match(/^\/api\/admin\/gm\/characters\/([^/]+)\/mail$/);
  if (method === 'POST' && mailMatch) {
    const charId = decodeURIComponent(mailMatch[1]);
    const body = (await readJsonBody(request)) as Partial<GmAidMailInput> | null;
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'INVALID_BODY', message: '請提供信件內容。' }, 400, extraHeaders);
    }
    const mail = await sendGmAidMail(store, charId, {
      title: String(body.title ?? '[GM 援助通知]'),
      content: String(body.content ?? ''),
      rewardSilver: typeof body.rewardSilver === 'number' ? body.rewardSilver : 0,
      rewardItemId: typeof body.rewardItemId === 'string' ? body.rewardItemId : undefined,
      rewardItemQty: typeof body.rewardItemQty === 'number' ? body.rewardItemQty : undefined
    });
    if (!mail) return jsonResponse({ error: 'NOT_FOUND', message: '角色不存在。' }, 404, extraHeaders);
    logAudit('GM_ADMIN', verified.userId, 'SEND_GM_MAIL', {
      targetCharacterId: charId,
      mailId: mail.id,
      rewardSilver: mail.rewardSilver,
      rewardItemId: mail.rewardItemId ?? 'none'
    });
    return jsonResponse({ success: true, mail }, 200, extraHeaders);
  }

  return null;
}

async function routeAdminForumExport(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  if (request.method !== 'GET' || url.pathname !== '/api/admin/forum/export') return null;
  const expectedKey = (env.ADMIN_EXPORT_KEY ?? '').trim();
  if (!expectedKey) {
    return jsonResponse(
      { error: 'EXPORT_NOT_CONFIGURED', message: '未設定 ADMIN_EXPORT_KEY，維運匯出端點已關閉。' },
      503,
      extraHeaders
    );
  }
  const authHeader = request.headers.get('Authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const providedKey = bearer || (request.headers.get('X-Admin-Key') ?? '').trim();
  if (!providedKey || providedKey !== expectedKey) {
    return jsonResponse({ error: 'UNAUTHORIZED', message: '管理金鑰無效。' }, 401, extraHeaders);
  }

  const boardParam = (url.searchParams.get('boardId') ?? 'main_story').trim();
  const postIdParam = url.searchParams.get('postId')?.trim() || undefined;
  const tagParam = url.searchParams.get('tag')?.trim() || undefined;
  const formatParam = url.searchParams.get('format')?.trim().toLowerCase() === 'markdown' ? 'markdown' : 'json';

  const store = new D1Store(env.DB);
  let posts: StoredPost[] = [];
  if (postIdParam) {
    const p = await store.getPostById(postIdParam);
    posts = p ? [p] : [];
  } else if (boardParam === 'all') {
    const seen = new Set<string>();
    for (const b of BOARDS) {
      const list = await store.getPostsByBoard(b.id);
      for (const p of list) {
        if (!seen.has(p.id)) {
          seen.add(p.id);
          posts.push(p);
        }
      }
    }
  } else {
    posts = await store.getPostsByBoard(boardParam);
  }

  const repliesByPostId = new Map<string, StoredReply[]>();
  for (const p of posts) {
    repliesByPostId.set(p.id, await store.getReplies(p.id));
  }

  const report = buildForumDiscussionExportReport(posts, repliesByPostId, {
    boardId: boardParam === 'all' ? undefined : boardParam,
    postId: postIdParam,
    tag: tagParam,
    format: formatParam
  });

  if (formatParam === 'markdown') {
    return new Response(formatForumDiscussionExportMarkdown(report), {
      status: 200,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', ...extraHeaders }
    });
  }
  return jsonResponse(report, 200, extraHeaders);
}

async function routeForum(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  if (!path.startsWith('/api/forum/') && !path.startsWith('/api/bbs')) return null;
  const store = new D1Store(env.DB);
  const segments = path.split('/').filter(Boolean); // ['api','forum',...] 或 ['api','bbs',...]

  // 1. GET /api/forum/boards, /api/forum/topics, /api/bbs, /api/bbs/topics
  if (
    method === 'GET' &&
    ((segments.length === 3 && segments[0] === 'api' && segments[1] === 'forum' && (segments[2] === 'boards' || segments[2] === 'topics')) ||
      (segments.length === 3 && segments[0] === 'api' && segments[1] === 'bbs' && (segments[2] === 'topics')) ||
      (segments.length === 2 && segments[0] === 'api' && segments[1] === 'bbs'))
  ) {
    const viewer = await resolveForumViewer(request, env, store);
    const availableBoards = BOARDS.filter(
      (b) => (!b.isUnderground || viewer.hasStirKey) && (b.id !== 'owners_chat' || viewer.isOwner)
    );
    return jsonResponse(
      {
        boards: availableBoards,
        hint: '請使用 GET /api/forum/boards/:boardId/posts 查看特定看板的文章列表。'
      },
      200,
      extraHeaders
    );
  }

  // 2. GET /api/forum/boards/:boardId/posts
  if (method === 'GET' && segments.length === 5 && segments[0] === 'api' && segments[1] === 'forum' && segments[2] === 'boards' && segments[4] === 'posts') {
    const boardId = decodeURIComponent(segments[3]);
    const subBoardId = url.searchParams.get('subBoardId') || undefined;
    const viewer = await resolveForumViewer(request, env, store);
    if (boardId === 'owners_chat' && !viewer.isOwner) {
      return jsonResponse({ error: 'PERMISSION_DENIED', message: '主人交流板僅限主人身分閱覽。' }, 403, extraHeaders);
    }
    if (boardId === 'stir_underground' && !viewer.hasStirKey) {
      return jsonResponse({ error: 'Not Found', message: 'Board not found' }, 404, extraHeaders);
    }
    const posts = (await store.getPostsByBoard(boardId, subBoardId)).filter((p) =>
      canViewSeededPost(p.id, viewer.completedActs)
    );
    return jsonResponse({ posts }, 200, extraHeaders);
  }

  // 3. GET /api/forum/posts/:postId
  if (method === 'GET' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'forum' && segments[2] === 'posts') {
    const postId = decodeURIComponent(segments[3]);
    const viewer = await resolveForumViewer(request, env, store);
    const post = await store.getPostById(postId);
    if (!post) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (post.boardId === 'owners_chat' && !viewer.isOwner) {
      return jsonResponse({ error: 'PERMISSION_DENIED', message: '主人交流板僅限主人身分閱覽。' }, 403, extraHeaders);
    }
    if (post.boardId === 'stir_underground' && !viewer.hasStirKey) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (!canViewSeededPost(post.id, viewer.completedActs)) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    const replies = await store.getReplies(postId);
    return jsonResponse({ post, replies }, 200, extraHeaders);
  }

  // 4. POST /api/forum/posts
  if (method === 'POST' && path === '/api/forum/posts') {
    const viewer = await resolveForumViewer(request, env, store);
    if (!viewer.caller) return authRequiredResponse(extraHeaders);
    const body = (await readJsonBody(request)) ?? {};
    const { boardId, subBoardId, authorId, title, content } = body as {
      boardId?: string;
      subBoardId?: string;
      authorId?: string;
      title?: string;
      content?: string;
    };
    if (!title || !content || !boardId) {
      return jsonResponse({ error: 'Bad Request', message: '標題、內容與板塊不可為空。' }, 400, extraHeaders);
    }
    const auth = await resolveForumAuthorStrict(viewer, boardId, authorId, extraHeaders);
    if ('error' in auth) return auth.error;
    const effectiveAuthorId = auth.authorId;
    const effectiveAuthorName = auth.authorName;
    if (boardId === 'stir_underground' && !viewer.hasStirKey) {
      return jsonResponse({ error: 'Forbidden', message: '無權在此地下機密板發文。' }, 403, extraHeaders);
    }
    const postType = ((body as { postType?: StoredPost['postType'] }).postType || 'general') as StoredPost['postType'];
    if (postType === 'auction') {
      const seller = auth.character;
      const auctionItemId = (body as { auctionItemId?: string }).auctionItemId;
      if (auctionItemId) {
        const itemDef = findMasterItem(auctionItemId);
        const circulation = itemDef ? assertItemCirculationAllowed(itemDef, 'auction') : { allowed: true };
        if (!circulation.allowed) {
          return jsonResponse(
            { error: 'ITEM_CIRCULATION_FORBIDDEN', message: circulation.reason ?? '該物品不可於拍賣場流通。' },
            403,
            extraHeaders
          );
        }
      }
      if (seller && Array.isArray(seller.inventory) && seller.inventory.length > 0 && auctionItemId) {
        const itemIdx = seller.inventory.findIndex((it: any) =>
          typeof it === 'string' ? it === auctionItemId : (it?.id === auctionItemId || it?.itemId === auctionItemId)
        );
        if (itemIdx === -1) {
          return jsonResponse({ error: 'Bad Request', message: '賣家未持有該拍賣物品，無法發起拍賣標單。' }, 400, extraHeaders);
        }
        seller.inventory.splice(itemIdx, 1);
        await store.saveCharacter(seller);
      }
    }
    const newPost: StoredPost = {
      id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      boardId,
      subBoardId,
      authorId: effectiveAuthorId,
      authorName: effectiveAuthorName,
      title: sanitizeUntrustedText(String(title), 120),
      content: sanitizeUntrustedText(String(content), 500),
      postType,
      pushCount: 0,
      booCount: 0,
      reputationRequired: (body as { reputationRequired?: number }).reputationRequired || 0,
      auctionItemId: (body as { auctionItemId?: string }).auctionItemId,
      auctionItemName: (body as { auctionItemName?: string }).auctionItemName,
      startingBid: (body as { startingBid?: number }).startingBid,
      buyoutPrice: (body as { buyoutPrice?: number }).buyoutPrice
        ? Number((body as { buyoutPrice?: number }).buyoutPrice)
        : undefined,
      currentHighestBid: (body as { startingBid?: number }).startingBid,
      highestBidderId: undefined,
      highestBidderName: undefined,
      isLocked: false,
      createdAt: new Date().toISOString()
    };
    await store.createPost(newPost);
    return jsonResponse({ success: true, post: newPost }, 200, extraHeaders);
  }

  // 5. POST /api/forum/posts/:postId/reply
  if (method === 'POST' && segments.length === 5 && segments[0] === 'api' && segments[1] === 'forum' && segments[2] === 'posts' && segments[4] === 'reply') {
    const viewer = await resolveForumViewer(request, env, store);
    if (!viewer.caller) return authRequiredResponse(extraHeaders);
    const postId = decodeURIComponent(segments[3]);
    const body = (await readJsonBody(request)) ?? {};
    const { authorId, content } = body as { authorId?: string; content?: string };
    if (!content || String(content).trim().length === 0) {
      return jsonResponse({ error: 'Bad Request', message: '回覆內容不可為空。' }, 400, extraHeaders);
    }
    const post = await store.getPostById(postId);
    if (!post) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (post.boardId === 'stir_underground' && !viewer.hasStirKey) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (!canViewSeededPost(post.id, viewer.completedActs)) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (post.isLocked) {
      return jsonResponse({ error: 'Bad Request', message: '文章已被結案鎖定，無法回覆。' }, 400, extraHeaders);
    }
    const auth = await resolveForumAuthorStrict(viewer, post.boardId, authorId, extraHeaders);
    if ('error' in auth) return auth.error;
    const existingReplies = await store.getReplies(postId);
    const ownReplyCount = existingReplies.filter((r) => r.authorId === auth.authorId).length;
    if (ownReplyCount >= MAX_FORUM_REPLIES_PER_CHAR_PER_POST) {
      return jsonResponse(
        { error: 'REPLY_LIMIT_EXCEEDED', message: `單一角色於同一篇文章最多回覆 ${MAX_FORUM_REPLIES_PER_CHAR_PER_POST} 則。` },
        429,
        extraHeaders
      );
    }
    const newReply: StoredReply = {
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      postId,
      authorId: auth.authorId,
      authorName: auth.authorName,
      content: sanitizeUntrustedText(String(content), 500),
      escrowLocked: false,
      createdAt: new Date().toISOString()
    };
    await store.addReply(newReply);
    return jsonResponse({ success: true, reply: newReply }, 200, extraHeaders);
  }

  // 6, 7, 7.5 POST /api/forum/posts/:postId/{bid,settle,buyout}
  // [STEP6] 拍賣變動路由經過 ChatHub DO 當單一寫入者（DO 單執行緒序列化）。
  // 執行邏輯在 src/server/auction/auctionOps.ts，與 Worker 共用同一份。
  if (
    method === 'POST' &&
    segments.length === 5 &&
    segments[0] === 'api' &&
    segments[1] === 'forum' &&
    segments[2] === 'posts' &&
    (segments[4] === 'bid' || segments[4] === 'settle' || segments[4] === 'buyout')
  ) {
    const caller = await resolveForumCaller(request, env, store);
    if (!caller) return authRequiredResponse(extraHeaders);
    if (caller.kind === 'owner') {
      return jsonResponse({ error: 'PERMISSION_DENIED', message: '主人權杖僅限在「主人們的聊天版」操作，無法參與拍賣。' }, 403, extraHeaders);
    }
    const stub = env.CHAT_HUB.get(env.CHAT_HUB.idFromName('global'));
    return forwardToDurableObject(stub, request, extraHeaders);
  }

  // 8. POST /api/forum/posts/:postId/vote (Push / Boo)
  if (method === 'POST' && segments.length === 5 && segments[0] === 'api' && segments[1] === 'forum' && segments[2] === 'posts' && segments[4] === 'vote') {
    const viewer = await resolveForumViewer(request, env, store);
    if (!viewer.caller) return authRequiredResponse(extraHeaders);
    const postId = decodeURIComponent(segments[3]);
    const body = (await readJsonBody(request)) ?? {};
    const type = (body as { type?: 'push' | 'boo' }).type;
    const post = await store.getPostById(postId);
    if (!post) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (post.boardId === 'stir_underground' && !viewer.hasStirKey) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    if (!canViewSeededPost(post.id, viewer.completedActs)) {
      return jsonResponse({ error: 'Not Found', message: '文章不存在。' }, 404, extraHeaders);
    }
    const auth = await resolveForumAuthorStrict(viewer, post.boardId, undefined, extraHeaders);
    if ('error' in auth) return auth.error;
    if (type === 'push') {
      post.pushCount = (post.pushCount || 0) + 1;
    } else if (type === 'boo') {
      post.booCount = (post.booCount || 0) + 1;
    }
    await store.savePost(post);
    return jsonResponse({ success: true, pushCount: post.pushCount, booCount: post.booCount }, 200, extraHeaders);
  }

  return null;
}

// --- chat: 3 endpoints (src/server/routes/chat.ts) ---

// [STEP5] 速率限制器是行程內狀態；Worker 每個 isolate 各有一份，
// 跨 isolate 不共享（正式環境限流較 Fastify 單一行程寬鬆），行為本身不變。
let chatRateTracker: RateLimitTracker = createRateLimitTracker();

async function routeChat(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  const store = new D1Store(env.DB);
  const segments = path.split('/').filter(Boolean);

  // GET /api/chat/messages?channel=
  if (method === 'GET' && path === '/api/chat/messages') {
    const channel = url.searchParams.get('channel') || 'all';
    const all = await store.getChatMessages();
    const messages = channel === 'all' ? all : all.filter((m) => m.channelId === 'all' || m.channelId === channel);
    return jsonResponse({ messages }, 200, extraHeaders);
  }

  // POST /api/chat/messages
  if (method === 'POST' && path === '/api/chat/messages') {
    const body = (await readJsonBody(request)) ?? {};
    const { channelId, senderId, senderName, content } = body as {
      channelId?: string;
      senderId?: string;
      senderName?: string;
      content?: string;
    };
    try {
      const result = postChatMessage(
        channelId as any,
        senderId as string,
        senderName as string,
        content as string,
        chatRateTracker
      );
      chatRateTracker = result.updatedTracker;
      // [STEP6] Fastify 版寫入行程內陣列後立即向全部 WS 客戶端廣播；
      // Worker 版寫入 D1（跨 isolate 可讀）後通知 ChatHub DO 廣播
      //（見下方 notifyChatHubBroadcast），即時廣播自本步起接通。
      const record: ChatMessageRecord = {
        id: result.message.id,
        channelId: result.message.channelId,
        senderId: result.message.senderId,
        senderName: result.message.senderName,
        content: result.message.content,
        timestamp: result.message.timestamp
      };
      await store.addChatMessage(record);
      // [STEP6] 寫入 D1 後通知 ChatHub 向全域 WS 連線廣播（再轉播進各房間）。
      await notifyChatHubBroadcast(env, record);
      return jsonResponse({ success: true, message: result.message }, 200, extraHeaders);
    } catch (err: any) {
      // Fastify 版任何 throw（含量表、空內容）皆回 429；此處忠實移植。
      return jsonResponse({ error: err.message || 'Rate limit exceeded' }, 429, extraHeaders);
    }
  }

  // POST /api/events/:eventId/vote
  // [STEP6] 投票狀態在 D1 VotingEvent 表。先查事件歸屬：有 missionSessionId
  // 者轉給該委託的 GameRoom（房間廣播），否則轉給全域 ChatHub。
  // 找不到事件時直接 404，不轉發。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'events' && segments[3] === 'vote') {
    const eventId = decodeURIComponent(segments[2]);
    const eventRow = await store.getVotingEventById(eventId);
    if (!eventRow) {
      return jsonResponse({ error: 'Event not found' }, 404, extraHeaders);
    }
    const stub = eventRow.missionSessionId
      ? env.GAME_ROOM.get(env.GAME_ROOM.idFromName(eventRow.missionSessionId))
      : env.CHAT_HUB.get(env.CHAT_HUB.idFromName('global'));
    return forwardToDurableObject(stub, request, extraHeaders);
  }

  return null;
}

// --- mission: 7 endpoints (src/server/routes/mission.ts) ---
//
// 隊伍建立／列表／申請／審核、出發（建 MissionSession）與委託查詢走 D1
//（Party／MissionSession 表，第 3 步）；tick 推進走 GameRoom DO（第 6 步）。

function resolveCommissionMinMembers(commissionId?: string): number {
  if (!commissionId) return 2;
  const commission = SEEDED_COMMISSIONS.find((c) => c.id === commissionId);
  return commission?.minMembers ?? 2;
}

async function routeMission(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  if (!path.startsWith('/api/parties') && !path.startsWith('/api/missions/')) return null;
  const store = new D1Store(env.DB);
  const segments = path.split('/').filter(Boolean); // ['api','parties',...] / ['api','missions',...]

  // POST /api/parties - Create Party
  if (method === 'POST' && path === '/api/parties') {
    const body = (await readJsonBody(request)) ?? {};
    const {
      leaderId,
      leaderRole,
      destination,
      commissionId,
      recruitmentType = 'open',
      recruitmentMode,
      departureRule = 'manual_by_leader',
      maxMembers = 8,
      minLevel,
      password,
      allowedCharacterIds,
      captainDominantBias,
      governanceMode
    } = body as {
      leaderId?: string;
      leaderRole?: PartyRole;
      destination?: string;
      commissionId?: string;
      recruitmentType?: 'open' | 'approval_required' | 'invite_only' | 'password';
      // [STEP6 設計決定 9] 新欄位 recruitmentMode（自由／審核）；未給時
      // 沿用舊欄位 recruitmentType，預設 open（沿用既有 creation 預設）。
      recruitmentMode?: 'open' | 'approval_required' | 'invite_only' | 'password';
      departureRule?: 'immediate_when_full' | 'timed_departure' | 'manual_by_leader';
      maxMembers?: number;
      minLevel?: number;
      password?: string;
      allowedCharacterIds?: string[];
      // [STEP6] 出發前隊長設定：平票決勝傾向與隨機事件處置方式。
      // 驗證與預設值在 D1Store.createParty（非法值視為預設）。
      captainDominantBias?: string;
      governanceMode?: string;
    };
    // [STEP6 設計決定 9] 人數上限：最低＝委託下限，最高 8。
    // 委託本身無最少人數資料欄位（MasterCommission 只有 recommendedMembers
    // 建議值）；現行 creation 固定 requiredRoles {vanguard:1, scout:1}，
    // 故結構下限取其總和 2。非法值回 400，不靜默箝制。
    const minMembers = resolveCommissionMinMembers(commissionId);
    if (!Number.isInteger(maxMembers) || maxMembers < minMembers || maxMembers > 8) {
      return jsonResponse(
        { error: 'INVALID_MAX_MEMBERS', message: `maxMembers must be an integer between ${minMembers} and 8` },
        400,
        extraHeaders
      );
    }
    const mode = recruitmentMode ?? recruitmentType;
    if (mode !== 'open' && mode !== 'approval_required' && mode !== 'invite_only' && mode !== 'password') {
      return jsonResponse(
        { error: `recruitmentMode must be one of: open, approval_required, invite_only, password` },
        400,
        extraHeaders
      );
    }
    const leaderChar = leaderId ? await store.getCharacterById(leaderId) : undefined;
    if (!leaderChar) {
      return jsonResponse({ error: 'Leader character not found' }, 404, extraHeaders);
    }
    const party = createPartyHelper(
      leaderId as string,
      charDisplayName(leaderChar),
      leaderRole as PartyRole,
      {
        type: mode,
        departureRule,
        maxMembers,
        minLevel,
        password,
        allowedCharacterIds,
        requiredRoles: { vanguard: 1, scout: 1 }
      },
      destination as string
    );
    if (typeof commissionId === 'string' && commissionId) {
      party.commissionId = commissionId;
    }
    await store.createParty(party, { captainDominantBias, governanceMode, maxMembers, recruitmentMode: mode });
    return jsonResponse({ success: true, party }, 200, extraHeaders);
  }

  // GET /api/parties?characterId= - List Open Parties with Visibility Scoping
  if (method === 'GET' && path === '/api/parties') {
    const characterId = url.searchParams.get('characterId') || undefined;
    const openParties = (await store.listRecruitingParties()).filter((p) => {
      if (p.rule.type === 'invite_only') {
        if (!characterId) return false;
        return (
          p.leaderId === characterId ||
          p.rule.allowedCharacterIds?.includes(characterId) ||
          p.members.some((m) => m.characterId === characterId)
        );
      }
      return true;
    });
    // [STEP6 設計決定 10 第 4 點] 招募審核時的申請者適配度：每名待審核
    // 申請者附系統算出的適配度（針對隊伍缺口／目標委託），供隊長審核時參考。
    const parties = openParties.map((p) => ({
      ...p,
      pendingApplicants: (p.pendingApplicants ?? []).map((a) => ({
        ...a,
        fit: computeApplicantFit(
          p,
          {
            characterId: a.characterId,
            name: a.name,
            role: a.role,
            level: (a as { level?: number }).level ?? 1
          },
          findCommissionForDestination(p.destination, p.commissionId)
        )
      }))
    }));
    return jsonResponse({ parties }, 200, extraHeaders);
  }

  // POST /api/parties/:id/apply - Apply/Join Party
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'apply') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const char = (body as { characterId?: string }).characterId
      ? await store.getCharacterById((body as { characterId: string }).characterId)
      : undefined;
    if (!char) {
      return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
    }
    // [STEP6 設計決定 9] 審核制申請附一句自我介紹（單行、至多 200 字）。
    const introduction = (body as { introduction?: unknown }).introduction;
    if (
      introduction !== undefined &&
      (typeof introduction !== 'string' || introduction.length > 200 || /[\r\n]/.test(introduction))
    ) {
      return jsonResponse(
        { error: 'introduction must be a single line of at most 200 characters' },
        400,
        extraHeaders
      );
    }
    try {
      const updatedParty = applyToPartyHelper(
        party,
        (body as { characterId: string }).characterId,
        charDisplayName(char),
        (body as { role: PartyRole }).role,
        char.level || 1,
        (body as { password?: string }).password,
        typeof introduction === 'string' ? introduction : undefined
      );
      await store.saveParty(updatedParty);
      return jsonResponse({ success: true, party: updatedParty }, 200, extraHeaders);
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 400, extraHeaders);
    }
  }

  // POST /api/parties/:id/review - Captain Review Applicant
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'review') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const { leaderId, applicantId, approve } = body as { leaderId?: string; applicantId?: string; approve?: boolean };
    if (party.leaderId !== leaderId) {
      return jsonResponse({ error: 'Only party leader can review applicants' }, 403, extraHeaders);
    }
    const pending = party.pendingApplicants || [];
    const applicant = pending.find((a) => a.characterId === applicantId);
    if (!applicant) {
      return jsonResponse({ error: 'Applicant not found in pending list' }, 404, extraHeaders);
    }
    // [STEP6 設計決定 10 第 4 點] 審核決定當下的申請者適配度（針對隊伍
    // 缺口／目標委託），附在回應裡作為決定紀錄。
    const applicantFit = computeApplicantFit(
      party,
      {
        characterId: applicant.characterId,
        name: applicant.name,
        role: applicant.role,
        level: (applicant as { level?: number }).level ?? 1
      },
      findCommissionForDestination(party.destination, party.commissionId)
    );
    const remainingApplicants = pending.filter((a) => a.characterId !== applicantId);
    if (approve) {
      if (party.members.length >= (party.rule.maxMembers || 8)) {
        return jsonResponse({ error: 'Party is already full' }, 400, extraHeaders);
      }
      party.members.push({
        characterId: applicant.characterId,
        name: applicant.name,
        role: applicant.role,
        isLeader: false,
        joinedAt: new Date().toISOString()
      });
    }
    party.pendingApplicants = remainingApplicants;
    await store.saveParty(party);
    return jsonResponse({ success: true, party, approved: approve, applicantFit }, 200, extraHeaders);
  }

  // POST /api/parties/:id/ready - Member marks ready (departure preparation)
  // [STEP6 設計決定 8/9] 準備完成＝鎖定當前快照、委託行動、隊伍分工。
  // 寫入時算一次：人數達成立上限（maxMembers）且全員皆為當前分工版本
  // 的 ready 時，Party.isReady 寫成 true（第 7 步 Cron 只查已 ready
  // 的隊伍派 DO 出發）。分工一改（divisionVersion＋1），舊 ready 失效
  // （待機室協調的擴充空間，結構已留）。未滿員時全員 ready 仍不算
  // ready；提前關閉招募並下調上限的功能待 K 確認，不在本步做。
  // [STEP6 設計決定 10] 呼叫端必須帶當下分工版本號（divisionVersion）：
  // 要帶對版本號，就必須先讀過當前分工（MCP 回傳當前分工給 Muse 確認，
  // Muse 必須讀過才能按——第 8 步 MCP 層的防線；此處為 Worker 端驗證）。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'ready') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const characterId = (body as { characterId?: string }).characterId;
    const divisionVersion = (body as { divisionVersion?: unknown }).divisionVersion;
    if (!characterId) {
      return jsonResponse({ error: 'characterId is required' }, 400, extraHeaders);
    }
    if (!Number.isInteger(divisionVersion)) {
      return jsonResponse(
        { error: 'divisionVersion is required: read the current division first, then confirm it' },
        400,
        extraHeaders
      );
    }
    try {
      const { party: updatedParty, changed, isReady, divisionVersion: currentVersion, lastMemberWaitStartedAt } =
        await store.setMemberReady(party.id, characterId, divisionVersion as number);
      return jsonResponse(
        { success: true, party: updatedParty, changed, isReady, divisionVersion: currentVersion, lastMemberWaitStartedAt },
        200,
        extraHeaders
      );
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 400, extraHeaders);
    }
  }

  // POST /api/parties/:id/close-recruitment - Captain closes recruitment early
  // [STEP6 設計決定 10] 隊長提前關閉招募：把人數上限下調到現有人數，
  // 即視為滿員（K 10:52 確認）。上限不得低於委託下限（結構下限 2）
  // 與現有人數。僅隊長可關閉。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'close-recruitment') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const leaderId = (body as { leaderId?: string }).leaderId;
    if (!leaderId) {
      return jsonResponse({ error: 'leaderId is required' }, 400, extraHeaders);
    }
    try {
      const minMembers = resolveCommissionMinMembers(party.commissionId);
      const { party: updatedParty, isReady, maxMembers } = await store.closeRecruitment(party.id, leaderId, minMembers);
      return jsonResponse({ success: true, party: updatedParty, isReady, maxMembers }, 200, extraHeaders);
    } catch (err: any) {
      const status = (err.message as string).startsWith('Only party leader') ? 403 : 400;
      return jsonResponse({ error: err.message }, status, extraHeaders);
    }
  }

  // --- Waiting room (第 6 步；K 2026-12-11 10:52 定案) ---
  //
  // 形式：結構化分工提案＋隊內訊息記錄（皆存 D1）。讀寫皆要求
  // characterId 為該隊成員：隊員的主人經其 Muse 的成員身分讀取
  // （主人看得到，其他隊伍看不到；身分模型細化屬第 8–9 步）。
  //
  // POST /api/parties/:id/messages - Send a party message
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'messages') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const characterId = (body as { characterId?: string }).characterId;
    const content = (body as { content?: unknown }).content;
    if (!characterId) {
      return jsonResponse({ error: 'characterId is required' }, 400, extraHeaders);
    }
    if (typeof content !== 'string' || content.trim().length === 0 || content.length > 1000) {
      return jsonResponse({ error: 'content must be a non-empty string of at most 1000 characters' }, 400, extraHeaders);
    }
    if (!party.members.some((m) => m.characterId === characterId)) {
      return jsonResponse({ error: 'Character is not a member of this party' }, 403, extraHeaders);
    }
    const char = await store.getCharacterById(characterId);
    if (!char) {
      return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
    }
    const message = await store.createPartyMessage(party.id, characterId, charDisplayName(char), content);
    return jsonResponse({ success: true, message }, 200, extraHeaders);
  }

  // GET /api/parties/:id/messages?characterId= - List party messages
  if (method === 'GET' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'messages') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const characterId = url.searchParams.get('characterId') || undefined;
    if (!characterId) {
      return jsonResponse({ error: 'characterId is required' }, 400, extraHeaders);
    }
    if (!party.members.some((m) => m.characterId === characterId)) {
      return jsonResponse({ error: 'Character is not a member of this party' }, 403, extraHeaders);
    }
    const messages = await store.listPartyMessages(party.id);
    return jsonResponse({ messages }, 200, extraHeaders);
  }

  // POST /api/parties/:id/division-proposals - Propose (and apply) a division
  // 提案即套用為當前分工：成員崗位寫入 membersJson、分工版本＋1、
  // 全部 ready 失效。成員以按準備完成表示接受當前分工版本，或再提案反制。
  // 回傳附系統算出的適配摘要（K 2026-12-11 11:01 定案；見 server/party/fit.ts）。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'division-proposals') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const characterId = (body as { characterId?: string }).characterId;
    const division = (body as { division?: unknown }).division;
    if (!characterId) {
      return jsonResponse({ error: 'characterId is required' }, 400, extraHeaders);
    }
    if (!party.members.some((m) => m.characterId === characterId)) {
      return jsonResponse({ error: 'Character is not a member of this party' }, 403, extraHeaders);
    }
    // 分工驗證：須為陣列、覆蓋全部現有成員各一次、崗位為合法 PartyRole
    //（見 domain/mission/types.ts PartyRole）。
    const validRoles = ['vanguard', 'guerrilla', 'aider', 'rearguard', 'midfielder', 'support', 'scout', 'dps'];
    if (!Array.isArray(division)) {
      return jsonResponse({ error: 'division must be an array of {characterId, role}' }, 400, extraHeaders);
    }
    const seen = new Set<string>();
    for (const entry of division as Array<{ characterId?: unknown; role?: unknown }>) {
      if (
        typeof entry !== 'object' || entry === null ||
        typeof entry.characterId !== 'string' ||
        typeof entry.role !== 'string' || !validRoles.includes(entry.role) ||
        !party.members.some((m) => m.characterId === entry.characterId) ||
        seen.has(entry.characterId)
      ) {
        return jsonResponse(
          { error: 'division must cover every member exactly once with a valid role' },
          400,
          extraHeaders
        );
      }
      seen.add(entry.characterId);
    }
    if (division.length !== party.members.length) {
      return jsonResponse({ error: 'division must cover every member exactly once' }, 400, extraHeaders);
    }
    const char = await store.getCharacterById(characterId);
    if (!char) {
      return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
    }
    try {
      // [STEP6 設計決定 10 第 6 點／11:01] 分工提案回傳附系統算出的適配摘要
      //（每項委託需求的覆蓋程度＋缺口說明；能力評估，不是成功率預測，
      // 不預告分支）。等級取自角色列；委託以目的地解析（現行解析不到，
      // 見 fit.ts，以隊伍規則為準）。
      const roleById = new Map(
        (division as Array<{ characterId: string; role: string }>).map((d) => [d.characterId, d.role])
      );
      const fitMembers = [];
      for (const m of party.members) {
        const memberChar = await store.getCharacterById(m.characterId);
        fitMembers.push({
          characterId: m.characterId,
          name: m.name,
          role: roleById.get(m.characterId) ?? m.role,
          level: memberChar?.level ?? (m as { level?: number }).level ?? 1
        });
      }
      const fit = computeFit(
        party,
        division as Array<{ characterId: string; role: string }>,
        fitMembers,
        findCommissionForDestination(party.destination, party.commissionId)
      );
      const { proposal, party: updatedParty, divisionVersion } = await store.applyDivisionProposal(
        party.id,
        characterId,
        charDisplayName(char),
        division as Array<{ characterId: string; role: string }>,
        fit as unknown as Record<string, unknown>
      );
      return jsonResponse(
        {
          success: true,
          party: updatedParty,
          proposal,
          divisionVersion,
          fitSummary: scopeFitSummary(fit, characterId, party.leaderId)
        },
        200,
        extraHeaders
      );
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 400, extraHeaders);
    }
  }

  // GET /api/parties/:id/division-proposals?characterId= - List division proposals
  if (method === 'GET' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'division-proposals') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const characterId = url.searchParams.get('characterId') || undefined;
    if (!characterId) {
      return jsonResponse({ error: 'characterId is required' }, 400, extraHeaders);
    }
    if (!party.members.some((m) => m.characterId === characterId)) {
      return jsonResponse({ error: 'Character is not a member of this party' }, 403, extraHeaders);
    }
    const proposals = await store.listDivisionProposals(party.id);
    // 儲存的適配摘要為 party scope 快照；讀取時依讀者切範圍
    //（隊長看全隊彙總，成員看自己的部分）。
    const withFit = proposals.map((p) => {
      let fitSummary: unknown = null;
      if (p.fitSummaryJson) {
        try {
          const stored = JSON.parse(p.fitSummaryJson) as Parameters<typeof scopeFitSummary>[0];
          fitSummary = scopeFitSummary(stored, characterId, party.leaderId);
        } catch {
          fitSummary = null;
        }
      }
      return { ...p, fitSummary };
    });
    return jsonResponse({ proposals: withFit }, 200, extraHeaders);
  }

  // POST /api/parties/:id/remove - Captain removes a member (stop-loss only)
  // [STEP6 設計決定 10 第 5 點] 隊長可以主動移除隊員，但只發生在隊伍分工
  // 無法協調時的止血，不是常規操作。編碼方式：僅隊長可移除、隊伍招募中、
  // 且尚未 isReady（已協調完成即將出發的隊伍不得任意移除）；隊長本人
  // 不可被移除。移除後分工有缺口，全部 ready 失效。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'remove') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const leaderId = (body as { leaderId?: string }).leaderId;
    const targetCharacterId = (body as { characterId?: string }).characterId;
    if (!leaderId || !targetCharacterId) {
      return jsonResponse({ error: 'leaderId and characterId are required' }, 400, extraHeaders);
    }
    if (party.leaderId !== leaderId) {
      return jsonResponse({ error: 'Only party leader can remove members' }, 403, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400, extraHeaders);
    }
    const settings = await store.getPartySettings(party.id);
    if (settings.isReady) {
      return jsonResponse(
        { error: 'Party is already ready; removal is only a stop-loss while coordinating' },
        400,
        extraHeaders
      );
    }
    try {
      const { party: updatedParty, removedCharacterId } = await store.removeMember(party.id, targetCharacterId);
      return jsonResponse({ success: true, party: updatedParty, removedCharacterId }, 200, extraHeaders);
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 400, extraHeaders);
    }
  }

  // POST /api/parties/:id/build-proposals - Captain proposes a build adjustment
  // [STEP6 設計決定 10 第 3 點] 隊長可以提議隊員調整構築（提議，不是命令），
  // 隊員決定要不要照做。以隊內訊息記錄（kind=build_proposal，結構化內容
  // 為 {targetCharacterId}；訊息本文即提議文字），隊員的主人亦可看見；
  // 伺服器不對隊員強制執行，隊員以實際改動（或不改動）回應。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'build-proposals') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400, extraHeaders);
    }
    const body = (await readJsonBody(request)) ?? {};
    const leaderId = (body as { leaderId?: string }).leaderId;
    const targetCharacterId = (body as { targetCharacterId?: string }).targetCharacterId;
    const suggestion = (body as { suggestion?: unknown }).suggestion;
    if (!leaderId || !targetCharacterId) {
      return jsonResponse({ error: 'leaderId and targetCharacterId are required' }, 400, extraHeaders);
    }
    if (party.leaderId !== leaderId) {
      return jsonResponse({ error: 'Only party leader can propose build adjustments' }, 403, extraHeaders);
    }
    if (targetCharacterId === leaderId) {
      return jsonResponse({ error: 'Cannot propose a build adjustment to yourself' }, 400, extraHeaders);
    }
    if (!party.members.some((m) => m.characterId === targetCharacterId)) {
      return jsonResponse({ error: 'Target is not a member of this party' }, 400, extraHeaders);
    }
    if (typeof suggestion !== 'string' || suggestion.trim().length === 0 || suggestion.length > 500) {
      return jsonResponse(
        { error: 'suggestion must be a non-empty string of at most 500 characters' },
        400,
        extraHeaders
      );
    }
    const leaderChar = await store.getCharacterById(leaderId);
    if (!leaderChar) {
      return jsonResponse({ error: 'Character not found' }, 404, extraHeaders);
    }
    const message = await store.createPartyMessage(party.id, leaderId, charDisplayName(leaderChar), suggestion, {
      kind: 'build_proposal',
      payload: { targetCharacterId }
    });
    return jsonResponse({ success: true, message }, 200, extraHeaders);
  }

  // POST /api/parties/:id/start - Start Mission
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'parties' && segments[3] === 'start') {
    const party = await store.getPartyById(decodeURIComponent(segments[2]));
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404, extraHeaders);
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party already started or disbanded (status: ${party.status})` }, 400, extraHeaders);
    }
    // [STEP7] 出發邏輯抽至 missionDispatch.dispatchParty（與 Cron 派發
    // 共用同一份；回應形狀不變——session.pool 為空物件另附 poolSnapshot，
    // 與 Fastify 的 PhaseTokenPool 實例序列化結果一致）。
    // [第 3 項後續] body 可選帶 commissionId（已驗證的委託 id）：寫入
    // MissionSession 供 tick 時查 phases 判定階段轉換點；未帶時為空，
    // tick 時跳過事件評估。
    const startBody = (await readJsonBody(request)) as { commissionId?: string } | null;
    const startCommissionId =
      typeof startBody?.commissionId === 'string' && startBody.commissionId ? startBody.commissionId : undefined;
    if (startCommissionId && !SEEDED_COMMISSIONS.some((c) => c.id === startCommissionId)) {
      return jsonResponse({ error: 'COMMISSION_NOT_FOUND', message: `找不到委託 "${startCommissionId}"。` }, 404, extraHeaders);
    }
    const { missionId, session } = await dispatchParty(store, party, undefined, startCommissionId);
    return jsonResponse({ success: true, missionId, session }, 200, extraHeaders);
  }

  // GET /api/missions/:id - Query Mission Status
  if (method === 'GET' && segments.length === 3 && segments[0] === 'api' && segments[1] === 'missions') {
    const row = await store.getMissionSessionById(decodeURIComponent(segments[2]));
    if (!row) {
      return jsonResponse({ error: 'Mission session not found' }, 404, extraHeaders);
    }
    const pool = new PhaseTokenPool(JSON.parse(row.poolTokensJson) as PoolToken[]);
    const settlementMarkers = row.settlementMarkersJson
      ? (JSON.parse(row.settlementMarkersJson) as Record<string, number>)
      : pool.getCounts().settlement;
    return jsonResponse(
      {
        mission: {
          id: row.id,
          partyId: row.partyId,
          destination: row.destination,
          currentTick: row.currentTick,
          maxTicks: row.maxTicks,
          status: row.status,
          logs: JSON.parse(row.logsJson) as string[],
          settlementMarkers,
          poolSnapshot: pool.getCounts()
        }
      },
      200,
      extraHeaders
    );
  }

  // GET /api/missions/:id/log?view=brief|full
  // [STEP6] 觀戰日誌走 GameRoom DO：brief 為委託現況快照（K 2026-12-11
  // 10:38 定案：當前標記數量、自己與隊伍成員狀態），full 為完整日誌
  //（給正在玩的 Muse）。
  if (method === 'GET' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'missions' && segments[3] === 'log') {
    const missionId = decodeURIComponent(segments[2]);
    const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(missionId));
    return forwardToDurableObject(stub, request, extraHeaders);
  }

  // GET /api/missions/:id/report - Detailed Commission Report (after settlement)
  // [STEP6] 詳細報告由 GameRoom DO 在結算時寫入 D1；此處只讀，未結算時 404。
  if (method === 'GET' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'missions' && segments[3] === 'report') {
    const report = await store.getCommissionReportByMission(decodeURIComponent(segments[2]));
    if (!report) {
      return jsonResponse({ error: 'Commission report not available yet' }, 404, extraHeaders);
    }
    return jsonResponse(
      {
        missionId: report.missionSessionId,
        partyId: report.partyId,
        destination: report.destination,
        status: report.status,
        createdAt: report.createdAt,
        report: JSON.parse(report.reportJson) as unknown
      },
      200,
      extraHeaders
    );
  }

  // POST /api/missions/:id/tick - Trigger Single Tick
  // [STEP6] 轉給該委託的 GameRoom DO：讀 D1 狀態、執行 tick、寫回 D1、廣播。
  if (method === 'POST' && segments.length === 4 && segments[0] === 'api' && segments[1] === 'missions' && segments[3] === 'tick') {
    const missionId = decodeURIComponent(segments[2]);
    const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(missionId));
    return forwardToDurableObject(stub, request, extraHeaders);
  }

  return null;
}

// --- social: 10 endpoints (src/server/routes/social.ts) ---
//
// 角色查表與持久化走 D1（findCharByIdOrHash／saveCharacter）；好友、名片、
// 信箱皆存在角色 extraJson（friends／mailbox／title／bio），與 Fastify
// 的 fileDb 角色形狀一致。

async function routeSocial(
  request: Request,
  env: Env,
  url: URL,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const path = url.pathname;
  const method = request.method;
  if (!path.startsWith('/api/social/')) return null;
  const store = new D1Store(env.DB);
  const segments = path.split('/').filter(Boolean); // ['api','social',...]

  // GET /api/social/card/:hashId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'card') {
    const char = await findCharByIdOrHash(store, decodeURIComponent(segments[3]));
    if (!char) return jsonResponse({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 找不到該角色名片。' }, 404, extraHeaders);
    const card = serializeCharacterCard(char, char.title, char.bio);
    const snapshot = freezeCombatSnapshot(char);
    return jsonResponse({ success: true, card, snapshot }, 200, extraHeaders);
  }

  // POST /api/social/card/update
  if (method === 'POST' && path === '/api/social/card/update') {
    const body = (await readJsonBody(request)) ?? {};
    const { characterId, title, bio } = body as { characterId?: string; title?: string; bio?: string };
    const char = characterId ? await findCharByIdOrHash(store, characterId) : undefined;
    if (!char) return jsonResponse({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    if (typeof title === 'string') char.title = title.slice(0, 30);
    if (typeof bio === 'string') char.bio = bio.slice(0, 100);
    await store.saveCharacter(char);
    return jsonResponse({ success: true, card: serializeCharacterCard(char, char.title, char.bio) }, 200, extraHeaders);
  }

  // GET /api/social/friends/:characterId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'friends') {
    const char = await findCharByIdOrHash(store, decodeURIComponent(segments[3]));
    if (!char) return jsonResponse({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    const populated: Array<Record<string, any>> = [];
    for (const f of char.friends || []) {
      const target = await findCharByIdOrHash(store, (f as { targetId: string }).targetId);
      const card = target ? serializeCharacterCard(target, target.title, target.bio) : null;
      populated.push({ ...(f as Record<string, any>), card });
    }
    const maxCapacity = calculateFriendCapacity(char.peakReputation || 0);
    return jsonResponse({ success: true, count: populated.length, maxCapacity, friends: populated }, 200, extraHeaders);
  }

  // POST /api/social/friends/invite
  if (method === 'POST' && path === '/api/social/friends/invite') {
    const body = (await readJsonBody(request)) ?? {};
    const { characterId, targetHashId } = body as { characterId?: string; targetHashId?: string };
    const sender = characterId ? await findCharByIdOrHash(store, characterId) : undefined;
    const target = targetHashId ? await findCharByIdOrHash(store, targetHashId) : undefined;
    if (!sender || !target) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 找不到指定角色。' }, 404, extraHeaders);
    if (sender.id === target.id) return jsonResponse({ error: 'CANNOT_INVITE_SELF', message: '[拒絕] 無法加自己為好友。' }, 400, extraHeaders);
    sender.friends = sender.friends || [];
    target.friends = target.friends || [];
    target.mailbox = target.mailbox || [];
    if (!canAddFriend(sender.friends.length, sender.peakReputation || 0)) {
      return jsonResponse({ error: 'FRIEND_CAPACITY_REACHED', message: '[錯誤] 您的好友數量已達上限。' }, 400, extraHeaders);
    }
    if (sender.friends.some((f: any) => f.targetId === target.id)) {
      return jsonResponse({ error: 'ALREADY_EXISTS', message: '[拒絕] 已在好友清單中或邀請待處理中。' }, 400, extraHeaders);
    }
    sender.friends.push({ targetId: target.id, status: 'pending_acceptance' });
    const inviteMail: MailItem = {
      id: `mail_inv_${Date.now()}`,
      category: 'strangers',
      title: `[好友邀請] 來自 ${charDisplayName(sender)}`,
      content: `${charDisplayName(sender)} 請求加您為好友。`,
      isRead: false,
      isLocked: false,
      createdAt: Date.now(),
      inviteSenderId: sender.id,
      inviteSenderHashId: (sender as { hashId?: string }).hashId
    } as unknown as MailItem;
    const mailRes = deliverMail(target.mailbox, inviteMail);
    if ('bounced' in mailRes) {
      sender.friends = sender.friends.filter((f: any) => f.targetId !== target.id);
      return jsonResponse({ error: 'MAILBOX_BOUNCED', message: '[退件] 對方信箱已滿，無法接收邀請。' }, 400, extraHeaders);
    }
    target.mailbox = mailRes.inbox;
    await store.saveCharacter(sender);
    await store.saveCharacter(target);
    return jsonResponse({ success: true, message: `[邀請送出] 已向 ${charDisplayName(target)} 發送好友申請。` }, 200, extraHeaders);
  }

  // POST /api/social/friends/respond
  if (method === 'POST' && path === '/api/social/friends/respond') {
    const body = (await readJsonBody(request)) ?? {};
    const { characterId, inviteSenderId, action, mailId } = body as {
      characterId?: string;
      inviteSenderId?: string;
      action?: 'accept' | 'reject';
      mailId?: string;
    };
    const responder = characterId ? await findCharByIdOrHash(store, characterId) : undefined;
    const sender = inviteSenderId ? await findCharByIdOrHash(store, inviteSenderId) : undefined;
    if (!responder || !sender) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    responder.mailbox = responder.mailbox || [];
    if (mailId) responder.mailbox = responder.mailbox.filter((m: any) => m.id !== mailId);
    if (action === 'reject') {
      sender.friends = (sender.friends || []).filter((f: any) => f.targetId !== responder.id);
      await store.saveCharacter(sender);
      await store.saveCharacter(responder);
      return jsonResponse({ success: true, action: 'rejected', message: '[已拒絕] 好友邀請已駁回。' }, 200, extraHeaders);
    }
    if (!canAddFriend((sender.friends || []).length, sender.peakReputation || 0)) {
      await store.saveCharacter(responder);
      return jsonResponse({ error: 'SENDER_FRIEND_CAPACITY_FULL', message: '[錯誤] 對方好友數量已達上限。' }, 400, extraHeaders);
    }
    if (!canAddFriend((responder.friends || []).length, responder.peakReputation || 0)) {
      return jsonResponse({ error: 'SELF_FRIEND_CAPACITY_FULL', message: '[錯誤] 您的好友數量已達上限。' }, 400, extraHeaders);
    }
    const { listA, listB } = acceptFriendInvite(sender.friends || [], responder.friends || [], sender.id, responder.id);
    sender.friends = listA;
    responder.friends = listB;
    await store.saveCharacter(sender);
    await store.saveCharacter(responder);
    return jsonResponse({ success: true, action: 'accepted', message: '[已接受] 雙方已成為好友。' }, 200, extraHeaders);
  }

  // DELETE /api/social/friends/:characterId/:targetId
  if (method === 'DELETE' && segments.length === 5 && segments[2] === 'friends') {
    const charA = await findCharByIdOrHash(store, decodeURIComponent(segments[3]));
    const charB = await findCharByIdOrHash(store, decodeURIComponent(segments[4]));
    if (!charA || !charB) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    const res = removeFriend(charA.friends || [], charB.friends || [], charA.id, charB.id);
    if ('error' in res) {
      return jsonResponse({ error: res.error, message: '[拒絕] 該邀請尚在等待對方接受，無法刪除。' }, 400, extraHeaders);
    }
    charA.friends = res.listA;
    charB.friends = res.listB;
    await store.saveCharacter(charA);
    await store.saveCharacter(charB);
    return jsonResponse({ success: true, message: '[雙向失聯] 已解除雙方好友關係。' }, 200, extraHeaders);
  }

  // GET /api/social/mail/:characterId
  if (method === 'GET' && segments.length === 4 && segments[2] === 'mail') {
    const char = await findCharByIdOrHash(store, decodeURIComponent(segments[3]));
    if (!char) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    return jsonResponse({ success: true, mailbox: char.mailbox || [] }, 200, extraHeaders);
  }

  // POST /api/social/mail/send
  if (method === 'POST' && path === '/api/social/mail/send') {
    const body = (await readJsonBody(request)) ?? {};
    const { characterId, targetHashId, title, content } = body as {
      characterId?: string;
      targetHashId?: string;
      title?: string;
      content?: string;
    };
    const sender = characterId ? await findCharByIdOrHash(store, characterId) : undefined;
    const target = targetHashId ? await findCharByIdOrHash(store, targetHashId) : undefined;
    if (!sender || !target) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 找不到目標角色。' }, 404, extraHeaders);
    const isFriend = (sender.friends || []).some((f: any) => f.targetId === target.id && f.status === 'accepted');
    const category = isFriend ? 'friends' : 'strangers';
    const newMail: MailItem = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      category,
      title: title || '(無主旨)',
      content: content || '',
      isRead: false,
      isLocked: false,
      createdAt: Date.now()
    };
    target.mailbox = target.mailbox || [];
    const res = deliverMail(target.mailbox, newMail);
    if ('bounced' in res) {
      return jsonResponse({ error: 'MAILBOX_BOUNCED', message: '[退件] 對方信箱已滿且無法自動清理，信件已被退回。' }, 400, extraHeaders);
    }
    target.mailbox = res.inbox;
    await store.saveCharacter(target);
    return jsonResponse({ success: true, mailId: newMail.id, message: '[信件已送達] 寄件成功。' }, 200, extraHeaders);
  }

  // POST /api/social/mail/lock
  if (method === 'POST' && path === '/api/social/mail/lock') {
    const body = (await readJsonBody(request)) ?? {};
    const { characterId, mailId, isLocked } = body as { characterId?: string; mailId?: string; isLocked?: boolean };
    const char = characterId ? await findCharByIdOrHash(store, characterId) : undefined;
    if (!char) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    char.mailbox = (char.mailbox || []).map((m: any) => (m.id === mailId ? { ...m, isLocked: Boolean(isLocked) } : m));
    await store.saveCharacter(char);
    return jsonResponse({ success: true, mailId, isLocked: Boolean(isLocked) }, 200, extraHeaders);
  }

  // DELETE /api/social/mail/:characterId/:mailId
  if (method === 'DELETE' && segments.length === 5 && segments[2] === 'mail') {
    const char = await findCharByIdOrHash(store, decodeURIComponent(segments[3]));
    if (!char) return jsonResponse({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' }, 404, extraHeaders);
    const mailId = decodeURIComponent(segments[4]);
    const targetMail = (char.mailbox || []).find((m: any) => m.id === mailId);
    if (targetMail?.category === 'important') {
      return jsonResponse({ error: 'CANNOT_DELETE_IMPORTANT', message: '[拒絕] 重要信件無法刪除。' }, 400, extraHeaders);
    }
    char.mailbox = (char.mailbox || []).filter((m: any) => m.id !== mailId);
    await store.saveCharacter(char);
    return jsonResponse({ success: true, message: '[刪除成功] 信件已自收件匣移除。' }, 200, extraHeaders);
  }

  return null;
}
