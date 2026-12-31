import { D1Store, type MemberDepartureSnapshot, type MissionSessionRow } from '../db/d1Store';
import type { Attributes } from '../../domain/character/types';
import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import type { PoolToken } from '../../domain/pool/types';
import type { Party } from '../../domain/mission/types';
import { validateCommissionDispatch } from '../../domain/mission/commissionThresholdGuard';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { spawnMatrixToPoolTokens } from './spawnMatrixPool';

/**
 * 委託出發共用邏輯（A 案第 7 步，自 worker.ts POST /api/parties/:id/start
 * 抽出；邏輯逐字相同，只換呼叫端）。
 *
 * 呼叫端有二：
 * - Worker HTTP 端點（手動出發，沿用既有回應形狀）。
 * - Cron 派發：Cron 查 D1 得已 ready 隊伍後，以 missionId 指定 GameRoom
 *   DO，由 DO 經 `POST /__internal/dispatch` 呼叫本模組出發（見
 *   src/server/do/gameRoom.ts）。出發本身只寫 D1（Party 進 in_mission、
 *   新建 MissionSession），狀態不在 DO storage，伺服器重啟後 GameRoom
 *   從 D1 重建即可繼續推進。
 *
 * 冪等：dispatchParty 只檢查 party.status 仍為 recruiting；重複出發的
 * 防線在呼叫端——DO 派發前先以 getActiveMissionSessionByPartyId 查既有
 * 進行中委託，有則直接回傳既有 missionId，不再呼叫本函式。
 */

export function newMissionId(): string {
  return `mission_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
}

/** 代幣池種子：逐字對照 TickScheduler.createMissionSession。 */
export function buildMissionPool(): PhaseTokenPool {
  const pool = new PhaseTokenPool();
  for (let i = 1; i <= 3; i++) {
    pool.addToken({
      id: `enemy_sandworm_${i}`,
      category: 'entity',
      subType: 'enemy_normal',
      name: `普通沙蟲 #${i}`,
      damage: 10,
      hp: 20
    } as unknown as PoolToken);
  }
  pool.addToken({
    id: 'enemy_lizard_init_1',
    category: 'entity',
    subType: 'enemy_initiative',
    name: '狂暴沙漠蜥蜴 (搶攻)',
    damage: 15,
    hp: 30
  } as unknown as PoolToken);
  for (let i = 1; i <= 2; i++) {
    pool.addToken({
      id: `env_heat_${i}`,
      category: 'environment',
      subType: 'env_negative',
      name: `高溫熱浪 #${i}`,
      intensity: 2
    } as unknown as PoolToken);
  }
  pool.addToken({
    id: 'env_whiteboard_1',
    category: 'environment',
    subType: 'whiteboard',
    name: '未探索遺跡深處'
  } as unknown as PoolToken);
  return pool;
}

export interface DispatchedMission {
  missionId: string;
  /** HTTP 回應形狀（與舊 parties/start 一致；pool 實例序列化後為空物件，另附 poolSnapshot）。 */
  session: {
    id: string;
    partyId: string;
    destination: string;
    currentTick: number;
    maxTicks: number;
    status: string;
    pool: Record<string, never>;
    logs: string[];
    createdAt: string;
    lastTickAt: string;
    poolSnapshot: ReturnType<PhaseTokenPool['getCounts']>;
  };
}

/**
 * 讓一支招募中隊伍出發：Party 進 in_mission、新建 in_progress 的
 * MissionSession（currentTick 0、maxTicks 8）。呼叫端須先確認隊伍
 * 已 ready（Cron 派發由 DO 在呼叫前再驗一次 isReady）。
 * commissionId 由呼叫端在已知時傳入（MCP game_dispatch_mission 會先
 * 驗證；REST start 端點可選帶）；寫入 MissionSession 供 tick 時查
 * 委託 phases 判定階段轉換點（見 incidentTrigger.ts）。未帶時為空，
 * tick 時跳過事件評估。
 */
export async function dispatchParty(
  store: D1Store,
  party: Party,
  missionId: string = newMissionId(),
  commissionId?: string,
  options?: { requireReady?: boolean }
): Promise<DispatchedMission> {
  if (party.status !== 'recruiting') {
    throw new Error(`Party already started or disbanded (status: ${party.status})`);
  }
  const effectiveId =
    commissionId ??
    party.commissionId ??
    (/^CM\d+$/.test(party.destination) ? party.destination : undefined);
  const commission = effectiveId ? SEEDED_COMMISSIONS.find((c) => c.id === effectiveId) : undefined;
  if (commission) {
    const settings = await store.getPartySettings(party.id);
    const allMembersReady =
      party.members.length > 0 &&
      party.members.every((m) => m.isReady === true || m.readyDivisionVersion === settings.divisionVersion);
    const check = validateCommissionDispatch(party, commission, {
      isReady: allMembersReady,
      requireReady: options?.requireReady ?? false
    });
    if (!check.allowed) {
      const msg = check.reason && check.errorCode ? `${check.errorCode}: ${check.reason}` : (check.errorCode ?? check.reason ?? 'COMMISSION_DISPATCH_REJECTED');
      throw new Error(msg);
    }
  }
  if (effectiveId) {
    party.destination = effectiveId;
    party.commissionId = effectiveId;
  }
  party.pendingInvites = [];
  party.status = 'in_mission';
  await store.saveParty(party);
  const pool = new PhaseTokenPool();
  if (commission?.phases?.[0]?.spawnMatrix) {
    for (const token of spawnMatrixToPoolTokens(commission.phases[0].spawnMatrix, 1)) {
      pool.addToken(token);
    }
  } else {
    for (const token of buildMissionPool().getAllTokens()) {
      pool.addToken(token);
    }
  }
  const memberSnapshots: Record<string, MemberDepartureSnapshot> = {};
  if (typeof store.getCharacterById === 'function') {
    for (const member of party.members) {
      const ch = await store.getCharacterById(member.characterId);
      if (!ch) continue;
    const rawAttrs = (ch.attributes ?? {}) as Record<string, number>;
    const attributes: Attributes = {
      STR: rawAttrs.STR ?? rawAttrs.str ?? 10,
      AGI: rawAttrs.AGI ?? rawAttrs.agi ?? 10,
      VIT: rawAttrs.VIT ?? rawAttrs.vit ?? 10,
      INT: rawAttrs.INT ?? rawAttrs.int ?? 10,
      DEX: rawAttrs.DEX ?? rawAttrs.dex ?? 10,
      LUK: rawAttrs.LUK ?? rawAttrs.luk ?? 10,
      SPR: rawAttrs.SPR ?? rawAttrs.spr ?? 10
    };
    const equippedItems = ((ch.equippedItems ?? []) as unknown[])
      .map((e) => (typeof e === 'string' ? e : String((e as { itemId?: string })?.itemId ?? '')))
      .filter((id) => id.length > 0);
    const equippedSkills = ((ch.equippedSkills ?? []) as unknown[])
      .map((s) => (typeof s === 'string' ? s : String((s as { skillId?: string })?.skillId ?? '')))
      .filter((id) => id.length > 0);
    const rawPouch = ((ch as { pouchItems?: unknown[]; pouch?: unknown[] }).pouchItems ??
      (ch as { pouch?: unknown[] }).pouch ??
      []) as Array<{ itemId?: string; quantity?: number }>;
    const pouchItems = rawPouch
      .filter((p) => p && typeof p.itemId === 'string' && p.itemId.length > 0)
      .map((p) => ({ itemId: p.itemId!, quantity: p.quantity ?? 1 }));
    const rawTalents = ((ch as { activeTalentIds?: unknown[]; talents?: { activeIds?: unknown[] } }).activeTalentIds ??
      (ch as { talents?: { activeIds?: unknown[] } }).talents?.activeIds ??
      []) as unknown[];
    const activeTalentIds = rawTalents.filter((id): id is string => typeof id === 'string' && id.length > 0);
    memberSnapshots[member.characterId] = {
      characterId: member.characterId,
      name: ch.name || member.name,
      level: ch.level ?? 1,
      attributes,
      equippedItems,
      equippedSkills,
      pouchItems,
      activeTalentIds,
      ...((ch as { isNpc?: boolean }).isNpc ? { isNpc: true } : {})
    };
    }
  }

  const maxTicks = commission?.phases?.reduce((s, p) => s + p.ticksCount, 0) || 8;
  const displayTitle = commission?.title ?? party.destination;
  const now = new Date().toISOString();
  const sessionRow: MissionSessionRow = {
    id: missionId,
    partyId: party.id,
    destination: effectiveId ?? party.destination,
    commissionId: effectiveId ?? undefined,
    currentTick: 0,
    maxTicks,
    status: 'in_progress',
    poolTokensJson: JSON.stringify(pool.getAllTokens()),
    logsJson: JSON.stringify([`[開始冒險] 隊伍出發前往「${displayTitle}」，初始探索代幣池已生成。`]),
    memberSnapshotsJson: JSON.stringify(memberSnapshots),
    createdAt: now,
    lastTickAt: now
  };
  await store.createMissionSession(sessionRow);
  return {
    missionId,
    session: {
      id: sessionRow.id,
      partyId: sessionRow.partyId,
      destination: sessionRow.destination,
      currentTick: 0,
      maxTicks,
      status: 'in_progress',
      pool: {},
      logs: JSON.parse(sessionRow.logsJson) as string[],
      createdAt: now,
      lastTickAt: now,
      poolSnapshot: pool.getCounts()
    }
  };
}
