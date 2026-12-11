/// <reference path="../../../worker-configuration.d.ts" />
import { D1Store, type MissionSessionRow } from '../db/d1Store';
import type { MissionSession } from '../db/inMemoryDb';
import { TickScheduler } from '../engine/tickScheduler';
import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import type { PoolToken } from '../../domain/pool/types';
import { processChatContent } from '../../domain/chat/chat';
import { handleVote } from './voteHandler';
import { buildBriefSnapshot, buildCommissionReport } from './spectatorLog';
import { jsonResponse, isWebSocketUpgrade, missionIdFromPath, eventIdFromPath } from './doUtil';

/**
 * GameRoom Durable Object（A 案第 6 步）。
 *
 * 一間委託一個 DO，id = missionId（Worker 以 idFromName(missionId) 取用）。
 * 持有委託本身的狀態：tick、階段、標記、投票。城鎮行動不走這裡
 * （走 Worker／D1 正常端點；出戰角色的裝備／技能／崗位變更由
 * actionPermissionGate 在 Worker 端擋，見 worker.ts）。
 *
 * 職責：
 * - POST /api/missions/:id/tick：讀 D1 狀態、執行一個 tick、寫回 D1、廣播。
 * - POST /api/events/:eventId/vote：委託事件投票（經 voteHandler）。
 * - GET /api/missions/:id/log：觀戰簡要／完整日誌（last_seen_tick 指標）。
 * - GET /ws?missionId=<id>：委託房間 WebSocket（Hibernation API），
 *   支援 SUBSCRIBE_MISSION、RECONNECT_SESSION（快照＋ missed logs）、CHAT。
 * - POST /__internal/relay-chat：ChatHub 轉播全域聊天進房間。
 *
 * 量測點：tick 執行時間（performance.now）記在 DO storage（lastTickMs、
 * tickMetricsMs 近 20 筆）並以 [TICK_METRIC] 寫 log；第 7 步 Cron 驅動
 * 時讀取。回應也帶 tickMs。
 */

export interface GameRoomEnv {
  DB: D1Database;
  CHAT_HUB: DurableObjectNamespace;
}

export class GameRoom {
  private readonly missionId: string;

  constructor(
    private readonly ctx: DurableObjectState,
    private readonly env: GameRoomEnv
  ) {
    // idFromName(missionId) 建立的 DO，name 即 missionId。
    this.missionId = ctx.id.name ?? '';
  }

  // ---------------------------------------------------------------- fetch

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (isWebSocketUpgrade(request)) {
      if (request.method !== 'GET' || path !== '/ws') {
        return jsonResponse({ error: 'Not Found' }, 404);
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server, [`mission:${this.missionId}`]);
      server.send(
        JSON.stringify({
          type: 'SYSTEM',
          message: '[系統] 伺服器連線成功。'
        })
      );
      // 讓 ChatHub 知道這間房間存在，全域聊天才能轉播進來；失敗不影響接線。
      await this.registerRoom().catch(() => undefined);
      return new Response(null, { status: 101, webSocket: client });
    }

    if (request.method === 'POST' && path === `/api/missions/${encodeURIComponent(this.missionId)}/tick`) {
      return this.handleTick();
    }
    if (request.method === 'POST' && path.startsWith('/api/missions/') && path.endsWith('/tick')) {
      // 路徑上的 missionId 與本 DO 不符：拒絕，不跨房間執行。
      return jsonResponse({ error: 'Mission session not found' }, 404);
    }

    if (request.method === 'POST' && path.startsWith('/api/events/') && path.endsWith('/vote')) {
      const eventId = eventIdFromPath(path);
      if (!eventId) return jsonResponse({ error: 'Not Found' }, 404);
      const body = await request.json().catch(() => null);
      const outcome = await handleVote(this.env.DB, eventId, body);
      if (outcome.resolved) {
        this.broadcast({
          type: 'VOTE_RESOLVED',
          eventId,
          currentWinning: (outcome.body as { currentWinning?: unknown }).currentWinning
        });
      }
      return jsonResponse(outcome.body, outcome.status);
    }

    if (request.method === 'GET' && path.startsWith('/api/missions/') && path.endsWith('/log')) {
      const missionId = missionIdFromPath(path);
      if (!missionId || missionId !== this.missionId) {
        return jsonResponse({ error: 'Mission session not found' }, 404);
      }
      return this.handleLog(url);
    }

    if (request.method === 'POST' && path === '/__internal/relay-chat') {
      const body = (await request.json().catch(() => null)) as { message?: unknown } | null;
      if (body?.message) {
        this.broadcast({ type: 'CHAT', data: body.message });
      }
      return jsonResponse({ success: true });
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  }

  // ---------------------------------------------------------------- tick

  private async handleTick(): Promise<Response> {
    const store = new D1Store(this.env.DB);
    const row = await store.getMissionSessionById(this.missionId);
    if (!row) {
      return jsonResponse({ error: 'Mission session not found' }, 404);
    }
    if (row.status !== 'in_progress') {
      return jsonResponse({ error: `Mission ${row.id} is not in progress (status: ${row.status})` }, 400);
    }
    const party = await store.getPartyById(row.partyId);
    if (!party) {
      return jsonResponse({ error: `Party ${row.partyId} not found` }, 500);
    }

    const session: MissionSession = {
      id: row.id,
      partyId: row.partyId,
      destination: row.destination,
      currentTick: row.currentTick,
      maxTicks: row.maxTicks,
      status: row.status as MissionSession['status'],
      pool: new PhaseTokenPool(JSON.parse(row.poolTokensJson) as PoolToken[]),
      logs: JSON.parse(row.logsJson || '[]') as string[],
      settlementMarkers: row.settlementMarkersJson
        ? (JSON.parse(row.settlementMarkersJson) as Record<string, number>)
        : undefined,
      restUntil: row.restUntil,
      createdAt: row.createdAt,
      lastTickAt: row.lastTickAt
    };

    const characters = new Map<string, any>();
    const skillsBefore = new Map<string, string>();
    for (const member of party.members) {
      const ch = await store.getCharacterById(member.characterId);
      if (ch) {
        characters.set(member.characterId, ch);
        skillsBefore.set(member.characterId, JSON.stringify((ch as { skills?: unknown }).skills ?? {}));
      }
    }

    // [STEP6] CPU 量測點（第 1 步量測的延續）：純 tick 計算耗時。
    const tickStart = performance.now();
    const result = TickScheduler.advanceTickWithData(session, party, characters);
    const tickMs = performance.now() - tickStart;
    await this.recordTickMetric(result.tick, tickMs);

    const updatedRow: MissionSessionRow = {
      ...row,
      currentTick: session.currentTick,
      status: session.status,
      poolTokensJson: JSON.stringify(session.pool.getAllTokens()),
      logsJson: JSON.stringify(session.logs),
      settlementMarkersJson: session.settlementMarkers
        ? JSON.stringify(session.settlementMarkers)
        : undefined,
      restUntil: session.restUntil,
      lastTickAt: session.lastTickAt
    };
    await store.saveMissionSession(updatedRow);

    // 熟練度變更寫回角色列（只寫 skills 真有變動的成員）。
    for (const [characterId, ch] of characters) {
      if (JSON.stringify((ch as { skills?: unknown }).skills ?? {}) !== skillsBefore.get(characterId)) {
        await store.saveCharacter(ch);
      }
    }

    // 結算：寫入詳細報告（委託結束後才有）。
    if (result.completed) {
      const votes = await store.listVotingEventsForMission(row.id);
      const report = buildCommissionReport(session, votes, result.settlementTokens);
      await store.saveCommissionReport({
        id: `report_${row.id}`,
        missionSessionId: row.id,
        partyId: row.partyId,
        destination: row.destination,
        status: session.status,
        reportJson: JSON.stringify(report),
        createdAt: new Date().toISOString()
      });
    }

    const payload = {
      type: 'TICK_UPDATE',
      missionId: row.id,
      tick: result.tick,
      completed: result.completed,
      logs: result.logs,
      counts: result.counts
    };
    this.broadcast(payload);

    return jsonResponse({
      success: true,
      result: {
        tick: result.tick,
        completed: result.completed,
        logs: result.logs,
        settlementTokens: result.settlementTokens
      },
      counts: result.counts,
      tickMs: Math.round(tickMs * 1000) / 1000
    });
  }

  private async recordTickMetric(tick: number, tickMs: number): Promise<void> {
    try {
      const rounded = Math.round(tickMs * 1000) / 1000;
      const prev = (await this.ctx.storage.get<number[]>('tickMetricsMs')) ?? [];
      await this.ctx.storage.put('tickMetricsMs', [...prev.slice(-19), rounded]);
      await this.ctx.storage.put('lastTickMs', rounded);
      await this.ctx.storage.put('lastTickAt', new Date().toISOString());
      console.log(`[TICK_METRIC] mission=${this.missionId} tick=${tick} tickMs=${tickMs.toFixed(3)}`);
    } catch {
      // 量測失敗不影響 tick 本身。
    }
  }

  // ---------------------------------------------------------------- log

  private async handleLog(url: URL): Promise<Response> {
    const store = new D1Store(this.env.DB);
    const row = await store.getMissionSessionById(this.missionId);
    if (!row) {
      return jsonResponse({ error: 'Mission session not found' }, 404);
    }
    const view = url.searchParams.get('view') ?? 'brief';
    const logs = JSON.parse(row.logsJson || '[]') as string[];
    if (view === 'full') {
      // 完整日誌：給正在玩的 Muse（它需要完整即時狀態），不走簡要限制。
      return jsonResponse({
        missionId: row.id,
        currentTick: row.currentTick,
        maxTicks: row.maxTicks,
        status: row.status,
        view: 'full',
        logs,
        totalLogsCount: logs.length
      });
    }

    // 簡要 log＝委託現況快照（K 2026-12-11 10:38 定案）：當前標記數量、
    // 自己與隊伍成員狀態。讀取時從 D1 現況組合，不存歷史、不用指標。
    const party = await store.getPartyById(row.partyId);
    const pool = new PhaseTokenPool(JSON.parse(row.poolTokensJson) as PoolToken[]);
    const counts = pool.getCounts() as unknown as Record<string, unknown>;
    return jsonResponse(
      buildBriefSnapshot({
        missionId: row.id,
        currentTick: row.currentTick,
        maxTicks: row.maxTicks,
        status: row.status,
        destination: row.destination,
        marks: counts,
        members: (party?.members ?? []).map((m) => ({
          characterId: m.characterId,
          name: m.name,
          role: m.role,
          isLeader: m.isLeader
        }))
      })
    );
  }

  // ---------------------------------------------------------------- websocket

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    let parsed: any;
    try {
      parsed = JSON.parse(typeof message === 'string' ? message : new TextDecoder().decode(message));
    } catch {
      return; // 忽略格式錯誤的訊息（與 Fastify hub.ts 一致）。
    }

    // 2. Subscribe to Mission Room（與 hub.ts 同名訊息；本 DO 只服務自己的委託）。
    if (parsed?.type === 'SUBSCRIBE_MISSION') {
      const mid = parsed.missionId as string | undefined;
      if (!mid || mid !== this.missionId) {
        ws.send(
          JSON.stringify({
            type: 'ERROR',
            code: 'MISSION_MISMATCH',
            message: `此房間只服務委託 ${this.missionId}`
          })
        );
        return;
      }
      ws.send(
        JSON.stringify({
          type: 'MISSION_SUBSCRIBED',
          missionId: mid,
          message: `已訂閱冒險房間 [${mid}] 即時事件廣播。`
        })
      );
      return;
    }

    // 3. Reconnect Session Snapshot Request（快照＋ lastTickIndex 之後的 logs）。
    if (parsed?.type === 'RECONNECT_SESSION') {
      const lastTickIndex = typeof parsed.lastTickIndex === 'number' ? parsed.lastTickIndex : 0;
      const store = new D1Store(this.env.DB);
      const row = await store.getMissionSessionById(this.missionId);
      if (!row) {
        ws.send(
          JSON.stringify({
            type: 'ERROR',
            code: 'MISSION_NOT_FOUND',
            message: `未找到任務實例 ${this.missionId}`
          })
        );
        return;
      }
      const pool = new PhaseTokenPool(JSON.parse(row.poolTokensJson) as PoolToken[]);
      const logs = JSON.parse(row.logsJson || '[]') as string[];
      ws.send(
        JSON.stringify({
          type: 'SESSION_SNAPSHOT',
          missionId: row.id,
          currentTick: row.currentTick,
          maxTicks: row.maxTicks,
          status: row.status,
          counts: pool.getCounts(),
          missedLogs: logs.slice(lastTickIndex),
          totalLogsCount: logs.length
        })
      );
      return;
    }

    // 1. Chat broadcast（房間內發言：寫 D1、廣播房間、轉給 ChatHub 轉播全域）。
    if (parsed?.type === 'CHAT') {
      try {
        const formattedText = processChatContent(parsed.senderName ?? '冒險者', parsed.content ?? '');
        const msgObj = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          channelId: parsed.channelId || 'all',
          senderId: parsed.senderId || 'anon',
          senderName: parsed.senderName || '冒險者',
          content: formattedText,
          timestamp: new Date().toISOString()
        };
        const store = new D1Store(this.env.DB);
        await store.addChatMessage(msgObj);
        this.broadcast({ type: 'CHAT', data: msgObj });
        await this.relayChatToHub(msgObj).catch(() => undefined);
      } catch {
        // 忽略格式錯誤的聊天訊息。
      }
      return;
    }
  }

  async webSocketClose(_ws: WebSocket, _code: number, _reason: string, _wasClean: boolean): Promise<void> {
    // Hibernation API 會自動清理關閉的連線，無需手動維護 Set。
  }

  async webSocketError(_ws: WebSocket, _error: unknown): Promise<void> {
    // 連線錯誤時不做額外處理；Hibernation API 會關閉該連線。
  }

  // ---------------------------------------------------------------- internal

  private broadcast(payload: unknown): void {
    const data = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets(`mission:${this.missionId}`)) {
      try {
        ws.send(data);
      } catch {
        // 已關閉的連線由 Hibernation API 清理。
      }
    }
  }

  private async registerRoom(): Promise<void> {
    const stub = this.env.CHAT_HUB.get(this.env.CHAT_HUB.idFromName('global'));
    await stub.fetch(
      new Request('http://internal/__internal/register-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId: this.missionId })
      })
    );
  }

  private async relayChatToHub(message: unknown): Promise<void> {
    const stub = this.env.CHAT_HUB.get(this.env.CHAT_HUB.idFromName('global'));
    await stub.fetch(
      new Request('http://internal/__internal/relay-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      })
    );
  }
}
