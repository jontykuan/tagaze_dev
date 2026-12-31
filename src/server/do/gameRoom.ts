/// <reference path="../../../worker-configuration.d.ts" />
import { D1Store, type MissionSessionRow } from '../db/d1Store';
import type { StoredCharacter } from '../db/fileDb';
import type { MissionSession } from '../db/inMemoryDb';
import { TickScheduler } from '../engine/tickScheduler';
import { dispatchParty, newMissionId } from '../engine/missionDispatch';
import { evaluateIncidentAfterTick, isPhaseTransitionTick } from '../engine/incidentTrigger';
import { spawnMatrixToPoolTokens } from '../engine/spawnMatrixPool';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { SEEDED_ITEMS } from '../../data/items';
import { SEEDED_SKILLS } from '../../data/skills';
import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import type { PoolToken } from '../../domain/pool/types';
import { processChatContent } from '../../domain/chat/chat';
import { handleVote } from './voteHandler';
import { resolveVotingEvent, type VotingEvent } from '../../domain/event/voting';
import { distributeCommissionLoot } from '../../domain/mission/lootDistributor';
import { calculateCommissionSettlement, type CommissionSettlementResult } from '../../domain/mission/commissionSettlement';
import { applyExpAndAutoLevel } from '../../domain/character/levelUp';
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
 * - POST /__internal/dispatch（第 7 步 Cron）：出發一支已 ready 隊伍
 *   （再驗 isReady、冪等回傳既有 missionId），狀態寫 D1。
 * - POST /__internal/cron-tick（第 7 步 Cron）：到期才推進一個 tick；
 *   上次 tick 未滿 15 分鐘即跳過（DO 單執行緒內重算，同一時間帶
 *   重複觸發不重複計 tick）。手動 tick 不走此防線（快轉用）。
 *
 * 投票事件（VotingEvent）沒有公開建立端點：tick 觸發事件時由 DO 內部
 * 建立（見進度檔第 6 步協調員決定 1）。[第 3 項後續] incidentEngine
 * 已接進 tick 路徑（見 src/server/engine/incidentTrigger.ts）：
 * advanceOneTick 在 tick 完成後評估——只在該委託 phases 的階段轉換
 * 點、單一委託至多 1 次（D1 既有事件列守門）；觸發時建 VotingEvent 列
 * （選項帶 stance、15 分鐘窗口）、寫 log、廣播，tick 回傳帶 incident
 * 資訊。評估 context 的中性預設值與缺口（區域詞彙不匹配、委託類型
 * 缺失、遞增補償無數字、分支替換未實作）見該模組頂部註解。
 * 投票窗口若建立，一律為 15 分鐘＝一個時間帶（domain createVotingEvent
 * 建表時 expiresAt 即 createdAt＋15 分鐘）。
 *
 * 量測點：tick 執行時間（performance.now）記在 DO storage（lastTickMs、
 * tickMetricsMs 近 20 筆）並以 [TICK_METRIC] 寫 log；第 7 步 Cron 驅動
 * 時讀取。回應也帶 tickMs。
 */

export interface GameRoomEnv {
  DB: D1Database;
  CHAT_HUB: DurableObjectNamespace;
}

interface CharacterMissionDelta {
  silverDelta?: number;
  expDelta?: number;
  reputationDelta?: number;
  completedMissionsCountDelta?: number;
  completedMissionId?: string;
  lootDrops?: Array<{ itemId: string; quantity: number }>;
  pouchConsumed?: Array<{ itemId: string; quantity: number }>;
  skills?: Record<string, number>;
}

function mergeLootDropsIntoInventory(
  rawInventory: unknown,
  lootDrops: Array<{ itemId: string; quantity: number }>
): Array<{ itemId: string; quantity: number }> {
  const inv = Array.isArray(rawInventory)
    ? rawInventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e }))
    : [];
  for (const drop of lootDrops) {
    const existing = inv.find((e: { itemId?: string }) => e.itemId === drop.itemId);
    if (existing) existing.quantity = (existing.quantity ?? 1) + drop.quantity;
    else inv.push({ itemId: drop.itemId, quantity: drop.quantity });
  }
  return inv;
}

async function mergeMissionDeltaAndSave(
  store: D1Store,
  characterId: string,
  fallback: StoredCharacter,
  delta: CharacterMissionDelta
): Promise<StoredCharacter> {
  const fresh = ((await store.getCharacterById(characterId)) ?? fallback) as any;
  if (delta.silverDelta) fresh.silver = (fresh.silver ?? 0) + delta.silverDelta;
  if (delta.expDelta) fresh.exp = (fresh.exp ?? 0) + delta.expDelta;
  if (delta.reputationDelta) fresh.reputation = (fresh.reputation ?? 0) + delta.reputationDelta;
  if (delta.completedMissionsCountDelta) {
    fresh.completedMissionsCount = (fresh.completedMissionsCount ?? 0) + delta.completedMissionsCountDelta;
  }
  if (delta.completedMissionId) {
    const prevIds: string[] = Array.isArray(fresh.completedMissionIds) ? fresh.completedMissionIds : [];
    if (!prevIds.includes(delta.completedMissionId)) {
      fresh.completedMissionIds = [...prevIds, delta.completedMissionId];
    }
  }
  if (delta.lootDrops && delta.lootDrops.length > 0) {
    fresh.inventory = mergeLootDropsIntoInventory(fresh.inventory, delta.lootDrops);
  }
  if (delta.pouchConsumed && delta.pouchConsumed.length > 0 && Array.isArray(fresh.inventory)) {
    let nextInv = fresh.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e }));
    for (const used of delta.pouchConsumed) {
      let rem = used.quantity;
      const out: Array<{ itemId: string; quantity: number }> = [];
      for (const e of nextInv) {
        if (rem > 0 && e.itemId === used.itemId) {
          const q = e.quantity ?? 1;
          if (q <= rem) { rem -= q; continue; }
          out.push({ ...e, quantity: q - rem });
          rem = 0;
        } else {
          out.push(e);
        }
      }
      nextInv = out;
    }
    fresh.inventory = nextInv;
  }
  if (delta.skills) {
    fresh.skills = { ...(fresh.skills ?? {}), ...delta.skills };
  }
  await store.saveCharacter(fresh);
  return fresh;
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

    // [STEP7 Cron] 內部端點（不對外公開）：出發／到期推進。呼叫端為
    // Worker 的 scheduled handler；missionId 由 Cron 指定（新建委託的
    // DO 即為本物件），dispatch 不依賴 this.missionId 的既有狀態。
    if (request.method === 'POST' && path === '/__internal/dispatch') {
      return this.handleDispatch(request);
    }
    if (request.method === 'POST' && path === '/__internal/cron-tick') {
      return this.handleCronTick(request);
    }

    if (request.method === 'POST' && path.startsWith('/api/events/') && path.endsWith('/vote')) {
      const eventId = eventIdFromPath(path);
      if (!eventId) return jsonResponse({ error: 'Not Found' }, 404);
      const body = await request.json().catch(() => null);
      const outcome = await handleVote(new D1Store(this.env.DB), eventId, body);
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
    const { status, body } = await this.advanceOneTick(row);
    return jsonResponse(body, status);
  }

  /**
   * [STEP7 Cron] 出發一支已 ready 隊伍（Cron 派發用；本 DO 的 id 即
   * Cron 指定的新 missionId）。出發前再驗一次：已有進行中委託時回傳
   * 既有 missionId（冪等，不另建）；隊伍非 recruiting 或未 ready 時拒絕。
   * 狀態全寫 D1，DO 本身不持有委託狀態。
   */
  private async handleDispatch(request: Request): Promise<Response> {
    const store = new D1Store(this.env.DB);
    const body = (await request.json().catch(() => null)) as { partyId?: string; missionId?: string } | null;
    const partyId = body?.partyId;
    if (!partyId) {
      return jsonResponse({ error: 'partyId is required' }, 400);
    }
    const party = await store.getPartyById(partyId);
    if (!party) {
      return jsonResponse({ error: 'Party not found' }, 404);
    }
    const existing = await store.getActiveMissionSessionByPartyId(party.id);
    if (existing) {
      return jsonResponse({ success: true, missionId: existing.id, alreadyDispatched: true });
    }
    if (party.status !== 'recruiting') {
      return jsonResponse({ error: `Party is not recruiting (status: ${party.status})` }, 400);
    }
    // Cron 的名單是查詢當下的快照；出發前再驗一次 isReady（寫入端狀態
    // 可能已變，例如分工改版使 ready 失效）。
    const settings = await store.getPartySettings(party.id);
    if (!settings.isReady) {
      return jsonResponse({ error: 'Party is not ready', partyId: party.id }, 400);
    }
    const missionId = body?.missionId || newMissionId();
    try {
      const { session } = await dispatchParty(store, party, missionId, party.commissionId, { requireReady: true });
      return jsonResponse({ success: true, missionId, session });
    } catch (e) {
      return jsonResponse({ error: e instanceof Error ? e.message : String(e) }, 400);
    }
  }

  /**
   * [STEP7 Cron] 到期推進一個 tick（Cron 派發用）。手動 tick 不走此處。
   * 冪等防線（DO 單執行緒內重算，D1 為準）：
   * - 非 in_progress／已跑滿 maxTicks：跳過（skipped，非錯誤）。
   * - 上次 tick 距本時間帶（slotTime，Cron 的 scheduledTime）未滿
   *   15 分鐘：跳過。lastTickAt 由 tick 寫成當下時間，故同一時間帶
   *   第二次觸發（重複投遞／手動重放）必定命中此分支，不重複計 tick。
   * 通過防線才執行 advanceOneTick；一個 tick 內的計算仍在 DO 內
   * （30 秒 CPU），Cron 本身只做派發。
   */
  private async handleCronTick(request: Request): Promise<Response> {
    const store = new D1Store(this.env.DB);
    const body = (await request.json().catch(() => null)) as { slotTime?: string } | null;
    const slotMs = body?.slotTime ? Date.parse(body.slotTime) : NaN;
    const slotTime = Number.isFinite(slotMs) ? new Date(slotMs) : new Date();
    const row = await store.getMissionSessionById(this.missionId);
    if (!row) {
      return jsonResponse({ error: 'Mission session not found' }, 404);
    }
    if (row.status !== 'in_progress') {
      return jsonResponse({
        success: false,
        skipped: 'NOT_IN_PROGRESS',
        missionId: row.id,
        status: row.status,
        currentTick: row.currentTick
      });
    }
    if (row.currentTick >= row.maxTicks) {
      return jsonResponse({
        success: false,
        skipped: 'AT_MAX_TICK',
        missionId: row.id,
        currentTick: row.currentTick,
        maxTicks: row.maxTicks
      });
    }
    const elapsedMs = slotTime.getTime() - new Date(row.lastTickAt).getTime();
    if (elapsedMs < 15 * 60 * 1000) {
      return jsonResponse({
        success: false,
        skipped: 'NOT_DUE',
        missionId: row.id,
        currentTick: row.currentTick,
        lastTickAt: row.lastTickAt,
        slotTime: slotTime.toISOString()
      });
    }
    const { status, body: tickBody } = await this.advanceOneTick(row, slotTime);
    return jsonResponse(tickBody, status);
  }

  /**
   * 一個 tick 的核心（手動 tick 與 Cron tick 共用）：讀 D1 狀態、執行
   * tick、寫回 D1、廣播。呼叫端須先完成各自的狀態／到期檢查。
   * Cron 路徑傳入 alignedTickAt（event.scheduledTime 整點邊界），避免
   * Worker 實際執行延遲數秒〜數十秒造成 lastTickAt > slotTime，進而
   * 讓下一個 15 分鐘 Cron 邊界誤判 NOT_DUE 而跳格。
   */
  private async advanceOneTick(
    row: MissionSessionRow,
    alignedTickAt?: Date
  ): Promise<{ status: number; body: unknown }> {
    const store = new D1Store(this.env.DB);
    const party = await store.getPartyById(row.partyId);
    if (!party) {
      return { status: 500, body: { error: `Party ${row.partyId} not found` } };
    }

    const parsedSnapshots = row.memberSnapshotsJson
      ? (JSON.parse(row.memberSnapshotsJson) as Record<string, import('../db/d1Store').MemberDepartureSnapshot>)
      : undefined;

    const rawMarkers = row.settlementMarkersJson
      ? (JSON.parse(row.settlementMarkersJson) as Record<string, number>)
      : undefined;
    const accumulatedHarvestDrops = new Map<string, number>();
    const accumulatedPouchConsumed = new Map<string, Map<string, number>>();
    if (rawMarkers) {
      for (const [k, v] of Object.entries(rawMarkers)) {
        if (k.startsWith('drop:') && v > 0) {
          const rest = k.slice('drop:'.length);
          const key = rest.includes(':') ? rest : `harvest_corpse:${rest}`;
          accumulatedHarvestDrops.set(key, (accumulatedHarvestDrops.get(key) ?? 0) + v);
        } else if (k.startsWith('pouch:') && v > 0) {
          const rest = k.slice('pouch:'.length);
          const sep = rest.lastIndexOf(':');
          if (sep > 0) {
            const charId = rest.slice(0, sep);
            const itemId = rest.slice(sep + 1);
            let charMap = accumulatedPouchConsumed.get(charId);
            if (!charMap) {
              charMap = new Map<string, number>();
              accumulatedPouchConsumed.set(charId, charMap);
            }
            charMap.set(itemId, (charMap.get(itemId) ?? 0) + v);
          }
        }
      }
    }

    const session: MissionSession = {
      id: row.id,
      partyId: row.partyId,
      destination: row.destination,
      commissionId: row.commissionId,
      currentTick: row.currentTick,
      maxTicks: row.maxTicks,
      status: row.status as MissionSession['status'],
      pool: new PhaseTokenPool(JSON.parse(row.poolTokensJson) as PoolToken[]),
      logs: JSON.parse(row.logsJson || '[]') as string[],
      settlementMarkers: rawMarkers,
      memberSnapshots: parsedSnapshots,
      restUntil: row.restUntil,
      createdAt: row.createdAt,
      lastTickAt: row.lastTickAt
    };

    const characters = new Map<string, any>();
    const skillsBefore = new Map<string, string>();
    for (const member of party.members) {
      const ch = await store.getCharacterById(member.characterId);
      const snap = parsedSnapshots?.[member.characterId];
      if (snap) {
        const clonedSkills = { ...((ch as { skills?: Record<string, number> } | undefined)?.skills ?? {}) };
        const frozenChar = {
          ...(ch ?? { id: member.characterId }),
          id: member.characterId,
          name: snap.name,
          level: snap.level,
          attributes: { ...snap.attributes },
          equippedItems: [...snap.equippedItems],
          equippedSkills: [...snap.equippedSkills],
          pouchItems: snap.pouchItems.map((p) => ({ ...p })),
          activeTalentIds: [...snap.activeTalentIds],
          skills: clonedSkills,
          ...(snap.isNpc !== undefined ? { isNpc: snap.isNpc } : {})
        };
        characters.set(member.characterId, frozenChar);
        skillsBefore.set(member.characterId, JSON.stringify(clonedSkills));
      } else if (ch) {
        characters.set(member.characterId, ch);
        skillsBefore.set(member.characterId, JSON.stringify((ch as { skills?: unknown }).skills ?? {}));
      }
    }

    // [STEP6] CPU 量測點（第 1 步量測的延續）：純 tick 計算耗時。
    const tickStart = performance.now();
    const result = TickScheduler.advanceTickWithData(session, party, characters);
    for (const drop of result.harvestedDrops) {
      const src = drop.source ?? 'harvest_corpse';
      const key = `${src}:${drop.itemId}`;
      accumulatedHarvestDrops.set(
        key,
        (accumulatedHarvestDrops.get(key) ?? 0) + drop.quantity
      );
    }
    if (result.personalScores) {
      for (const [charId, score] of Object.entries(result.personalScores)) {
        if (score.pouchItemsConsumed && score.pouchItemsConsumed.length > 0) {
          let charMap = accumulatedPouchConsumed.get(charId);
          if (!charMap) {
            charMap = new Map<string, number>();
            accumulatedPouchConsumed.set(charId, charMap);
          }
          for (const used of score.pouchItemsConsumed) {
            charMap.set(used.itemId, (charMap.get(used.itemId) ?? 0) + used.quantity);
          }
        }
        const frozenChar = characters.get(charId);
        if (parsedSnapshots?.[charId] && Array.isArray(frozenChar?.pouchItems)) {
          parsedSnapshots[charId].pouchItems = frozenChar.pouchItems.map((p: { itemId: string; quantity: number }) => ({ ...p }));
        }
      }
    }
    const tickMs = performance.now() - tickStart;
    await this.recordTickMetric(result.tick, tickMs);

    // [第 3 項後續] 突發事件評估（tick 完成後；見 incidentTrigger.ts）：
    // 只在階段轉換點判定、單一委託至多 1 次；觸發時建 VotingEvent 列。
    // 評估用 tick 後狀態（結算標記、池現況）；觸發時補一筆 log 進
    // session.logs（隨 updatedRow 一起寫回 D1）。
    const commLookupId =
      row.commissionId || (/^CM\d+$/.test(row.destination) ? row.destination : undefined);
    const commission = commLookupId
      ? SEEDED_COMMISSIONS.find((c) => c.id === commLookupId)
      : undefined;
    if (commission && isPhaseTransitionTick(commission, result.tick) && commission.phases) {
      let acc = 0;
      for (let i = 0; i < commission.phases.length - 1; i++) {
        acc += commission.phases[i].ticksCount;
        if (acc === result.tick) {
          const nextPhase = commission.phases[i + 1];
          for (const token of spawnMatrixToPoolTokens(nextPhase.spawnMatrix, nextPhase.phaseIndex)) {
            session.pool.addToken(token);
          }
          break;
        }
      }
    }
    const levels = [...characters.values()].map((ch) => (ch as { level?: number }).level ?? 1);
    const partyLevelAvg = levels.length > 0 ? levels.reduce((a, b) => a + b, 0) / levels.length : 1;
    const incidentInfo = await evaluateIncidentAfterTick(store, {
      missionId: row.id,
      commission,
      tick: result.tick,
      totalTicks: session.maxTicks,
      currentMarks: result.settlementTokens,
      pool: session.pool,
      partyLevelAvg,
      captainDominantBias: await store.getPartyBias(party.id)
    });
    result.incident = incidentInfo;
    if (incidentInfo.triggered) {
      session.logs.push(
        `[突發事件] ${incidentInfo.title ?? ''}——請在 15 分鐘內投票決定應對方式。`
      );
    }

    const openVotes = await store.listVotingEventsForMission(row.id);
    for (const v of openVotes) {
      if (v.status === 'voting' && (result.completed || Date.now() > Date.parse(v.expiresAt))) {
        const domainEvt: VotingEvent = {
          id: v.id,
          title: v.title,
          description: v.description,
          options: JSON.parse(v.optionsJson || '[]'),
          status: 'voting',
          votedCharacterIds: JSON.parse(v.votedCharacterIdsJson || '[]'),
          createdAt: v.createdAt,
          expiresAt: v.expiresAt
        };
        const res = resolveVotingEvent(domainEvt, v.captainDominantBias as 'AGGRESSIVE' | 'CAUTIOUS' | undefined);
        await store.saveVotingEvent({ ...v, status: 'resolved', resolvedOptionId: res.selectedOptionId });
        const chosen = domainEvt.options.find((o) => o.id === res.selectedOptionId);
        session.logs.push(
          `[突發事件] 「${v.title}」投票窗口結束，依預設傾向(${v.captainDominantBias})自動決議：${chosen?.text ?? res.selectedOptionId}。`
        );
      }
    }

    let pendingLeaderLoot: { itemId: string; quantity: number }[] = [];
    let settlementMetrics: CommissionSettlementResult | undefined;
    let lootBreakdown:
      | {
          baseLoot: Array<{ itemId: string; name: string; quantity: number }>;
          bonusDraws: Array<{ itemId: string; name: string; quantity: number }>;
          skillHarvestDrops: Array<{
            itemId: string;
            name: string;
            quantity: number;
            source: 'harvest_corpse' | 'gather_resource';
            holders: Array<{ characterId: string; name: string; skillId: string; skillName: string }>;
          }>;
        }
      | undefined;
    const rewardsSummary: Array<{
      characterId: string;
      name: string;
      silver: number;
      exp: number;
      expFactor?: number;
      expNote?: string;
      reputation: number;
      loot: Array<{ itemId: string; name: string; quantity: number }>;
    }> = [];
    if (result.completed && session.status === 'completed' && commission) {
      const playerChars = [...characters.values()].filter((ch) => !(ch as { isNpc?: boolean }).isNpc);
      const partySize = Math.max(1, playerChars.length);
      const lootContract = party.rule?.lootContract ?? 'equal_split';
      const remainingHostileOrUnknown = session.pool
        .getAllTokens()
        .filter((t) => {
          const tt = (t as { type?: string }).type;
          return tt === 'enemy_initiative' || tt === 'enemy_normal' || tt === 'whiteboard';
        }).length;
      const memberRoles = party.members
        .filter((m) => playerChars.some((ch) => ch.id === m.characterId))
        .map((m) => m.role ?? 'vanguard');
      settlementMetrics = calculateCommissionSettlement({
        rank: commission.rank ?? 'E',
        baseSilver: commission.rewardSilver ?? 0,
        baseExp: commission.rewardExp ?? 0,
        partySize,
        memberRoles,
        remainingHostileOrUnknown,
        settlementTokens: result.settlementTokens
      });
      const baseLootTable = commission.lootTable ?? [];
      const lootItems = baseLootTable.map((l) => ({
        itemId: l.itemId,
        quantity: l.minQty * partySize
      }));
      const baseLootRecord = lootItems.map((li) => ({
        itemId: li.itemId,
        name: SEEDED_ITEMS.find((it) => it.id === li.itemId)?.name ?? li.itemId,
        quantity: li.quantity
      }));
      const bonusDrawMap = new Map<string, number>();
      if (settlementMetrics.bonusLootDraws > 0 && baseLootTable.length > 0) {
        for (let b = 0; b < settlementMetrics.bonusLootDraws; b++) {
          const entry = baseLootTable[b % baseLootTable.length];
          bonusDrawMap.set(entry.itemId, (bonusDrawMap.get(entry.itemId) ?? 0) + 1);
          const existing = lootItems.find((li) => li.itemId === entry.itemId);
          if (existing) existing.quantity += 1;
          else lootItems.push({ itemId: entry.itemId, quantity: 1 });
        }
      }
      const collectSkillHolders = (effectType: 'harvest_corpse' | 'gather_resource') => {
        const holders: Array<{ characterId: string; name: string; skillId: string; skillName: string }> = [];
        for (const ch of playerChars) {
          const eq = (ch.equippedSkills ?? []) as Array<{ skillId?: string } | string>;
          for (const entry of eq) {
            const sid = typeof entry === 'string' ? entry : entry?.skillId;
            if (!sid) continue;
            const sk = SEEDED_SKILLS.find((s) => s.id === sid);
            if (sk && (sk.effects ?? []).some((e) => e.type === effectType)) {
              holders.push({ characterId: ch.id, name: ch.name, skillId: sk.id, skillName: sk.name });
            }
          }
        }
        return holders;
      };
      const harvestHolders = collectSkillHolders('harvest_corpse');
      const gatherHolders = collectSkillHolders('gather_resource');
      const skillHarvestDropsRecord: Array<{
        itemId: string;
        name: string;
        quantity: number;
        source: 'harvest_corpse' | 'gather_resource';
        holders: Array<{ characterId: string; name: string; skillId: string; skillName: string }>;
      }> = [];
      for (const [dropKey, quantity] of accumulatedHarvestDrops) {
        const sep = dropKey.indexOf(':');
        const source: 'harvest_corpse' | 'gather_resource' =
          sep > 0 && dropKey.slice(0, sep) === 'gather_resource' ? 'gather_resource' : 'harvest_corpse';
        const itemId = sep > 0 ? dropKey.slice(sep + 1) : dropKey;
        skillHarvestDropsRecord.push({
          itemId,
          name: SEEDED_ITEMS.find((it) => it.id === itemId)?.name ?? itemId,
          quantity,
          source,
          holders: source === 'gather_resource' ? gatherHolders : harvestHolders
        });
        const existing = lootItems.find((li) => li.itemId === itemId);
        if (existing) existing.quantity += quantity;
        else lootItems.push({ itemId, quantity });
      }
      lootBreakdown = {
        baseLoot: baseLootRecord,
        bonusDraws: Array.from(bonusDrawMap.entries()).map(([itemId, quantity]) => ({
          itemId,
          name: SEEDED_ITEMS.find((it) => it.id === itemId)?.name ?? itemId,
          quantity
        })),
        skillHarvestDrops: skillHarvestDropsRecord
      };
      const lootRes = distributeCommissionLoot(
        lootContract,
        playerChars.map((c) => c.id),
        lootItems
      );
      pendingLeaderLoot = lootRes.pendingLeaderLoot;
      const silverShare = settlementMetrics.perMemberSilver;
      const baseExpShare = settlementMetrics.perMemberExp;
      session.logs.push(`[結算評級] ${settlementMetrics.summaryNote}`);
      const corpseDrops = skillHarvestDropsRecord.filter((d) => d.source === 'harvest_corpse');
      if (corpseDrops.length > 0) {
        const who = harvestHolders.map((h) => `${h.name}(${h.skillName} ${h.skillId})`).join('、') || '隊伍解體技能';
        const dropText = corpseDrops.map((d) => `${d.name}(${d.itemId}) x${d.quantity}`).join('、');
        session.logs.push(`[結算][解體掉落] ${who} → ${dropText}（匯入隊伍戰利品池分配）。`);
      }
      const gatherDrops = skillHarvestDropsRecord.filter((d) => d.source === 'gather_resource');
      if (gatherDrops.length > 0) {
        const who = gatherHolders.map((h) => `${h.name}(${h.skillName} ${h.skillId})`).join('、') || '隊伍採集技能';
        const dropText = gatherDrops.map((d) => `${d.name}(${d.itemId}) x${d.quantity}`).join('、');
        session.logs.push(`[結算][採集掉落] ${who} → ${dropText}（匯入隊伍戰利品池分配）。`);
      }
      const recLevel = commission.minLevel ?? 1;
      for (const ch of playerChars) {
        const overLevel = Math.max(0, (ch.level ?? 1) - (recLevel + 2));
        const expFactor = Math.max(0.2, 1 - overLevel * 0.15);
        const gainedExp = Math.max(1, Math.floor(baseExpShare * expFactor));
        const completedCommId = row.commissionId || session.destination;
        const memberDrops = lootRes.perMemberLoot[ch.id] ?? [];
        const consumedMap = accumulatedPouchConsumed.get(ch.id);
        const pouchConsumed = consumedMap
          ? Array.from(consumedMap.entries()).map(([itemId, quantity]) => ({ itemId, quantity }))
          : undefined;
        const saved = await mergeMissionDeltaAndSave(store, ch.id, ch, {
          silverDelta: silverShare,
          expDelta: gainedExp,
          reputationDelta: commission.rewardReputation ?? 0,
          completedMissionsCountDelta: 1,
          completedMissionId: completedCommId,
          lootDrops: memberDrops,
          ...(pouchConsumed && pouchConsumed.length > 0 ? { pouchConsumed } : {})
        });
        session.logs.push(
          `[結算] ${ch.name} 獲得 銀幣 ${silverShare}、經驗 ${gainedExp} EXP（累計 ${saved.exp} EXP，可透過 upgrade_stat 消耗經驗提升屬性與等級）。`
        );
        rewardsSummary.push({
          characterId: ch.id,
          name: ch.name,
          silver: silverShare,
          exp: gainedExp,
          ...(expFactor < 1
            ? { expFactor, expNote: `高於建議等級 Lv.${recLevel}，經驗衰減至 ${Math.round(expFactor * 100)}%` }
            : {}),
          reputation: commission.rewardReputation ?? 0,
          loot: memberDrops.map((d) => ({
            itemId: d.itemId,
            name: SEEDED_ITEMS.find((it) => it.id === d.itemId)?.name ?? d.itemId,
            quantity: d.quantity
          }))
        });
      }
    }

    let persistedMarkers = session.settlementMarkers;
    if (!result.completed && (accumulatedHarvestDrops.size > 0 || accumulatedPouchConsumed.size > 0)) {
      const encoded: Record<string, number> = { ...(session.settlementMarkers ?? {}) };
      for (const [itemId, quantity] of accumulatedHarvestDrops) {
        encoded[`drop:${itemId}`] = quantity;
      }
      for (const [charId, charMap] of accumulatedPouchConsumed) {
        for (const [itemId, quantity] of charMap) {
          encoded[`pouch:${charId}:${itemId}`] = quantity;
        }
      }
      persistedMarkers = encoded;
    }

    const updatedRow: MissionSessionRow = {
      ...row,
      currentTick: session.currentTick,
      status: session.status,
      poolTokensJson: JSON.stringify(session.pool.getAllTokens()),
      logsJson: JSON.stringify(session.logs),
      settlementMarkersJson: persistedMarkers
        ? JSON.stringify(persistedMarkers)
        : undefined,
      memberSnapshotsJson: parsedSnapshots ? JSON.stringify(parsedSnapshots) : row.memberSnapshotsJson,
      restUntil: session.restUntil,
      lastTickAt: alignedTickAt ? alignedTickAt.toISOString() : session.lastTickAt
    };
    await store.saveMissionSession(updatedRow);

    // 熟練度變更寫回角色列（只寫 skills 真有變動的成員，重撈最新 D1 列避免覆寫城鎮裝備與結算獎勵）。
    for (const [characterId, ch] of characters) {
      if (JSON.stringify((ch as { skills?: unknown }).skills ?? {}) !== skillsBefore.get(characterId)) {
        await mergeMissionDeltaAndSave(store, characterId, ch, {
          skills: (ch as { skills?: Record<string, number> }).skills ?? {}
        });
      }
    }

    // 結算：寫入詳細報告（委託結束後才有）。
    if (result.completed) {
      const votes = await store.listVotingEventsForMission(row.id);
      const report = buildCommissionReport(session, votes, result.settlementTokens);
      if (pendingLeaderLoot.length > 0) Object.assign(report, { pendingLeaderLoot });
      if (rewardsSummary.length > 0) Object.assign(report, { rewardsSummary });
      if (settlementMetrics) Object.assign(report, { settlementMetrics });
      if (lootBreakdown) Object.assign(report, { lootBreakdown });
      Object.assign(report, {
        startedAt: row.createdAt,
        leaderId: party.leaderId,
        participantIds: [...characters.values()]
          .filter((ch) => !(ch as { isNpc?: boolean }).isNpc)
          .map((ch) => ch.id)
      });
      await store.saveCommissionReport({
        id: `report_${row.id}`,
        missionSessionId: row.id,
        partyId: row.partyId,
        destination: row.destination,
        status: session.status,
        reportJson: JSON.stringify(report),
        createdAt: new Date().toISOString()
      });
      await store.resetPartyAfterMission(party.id);
    }

    const payload = {
      type: 'TICK_UPDATE',
      missionId: row.id,
      tick: result.tick,
      completed: result.completed,
      logs: result.logs,
      counts: result.counts,
      incident: result.incident
    };
    this.broadcast(payload);

    return {
      status: 200,
      body: {
        success: true,
        result: {
          tick: result.tick,
          completed: result.completed,
          logs: result.logs,
          settlementTokens: result.settlementTokens,
          incident: result.incident
        },
        counts: result.counts,
        tickMs: Math.round(tickMs * 1000) / 1000
      }
    };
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
