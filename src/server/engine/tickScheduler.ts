import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import { TickPipeline } from '../../domain/engine/pipeline';
import type { ParticipantPlan, TickContext, ActionType, JobRole, PersonalScore } from '../../domain/engine/types';
import { calculateDerivedStats } from '../../domain/character/character';
import { calculateEffectiveCharacterStats } from '../../domain/talent/effectiveStats';
import { TALENTS_BY_ID } from '../../data/talents/masterTalents';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import type { Party } from '../../domain/mission/types';
import type { TokenCounts } from '../../domain/pool/types';
import { ThresholdEvaluator, type FormulaEvaluationContext } from '../../domain/skill/thresholdEvaluator';
import { SkillPipeline } from '../../domain/skill/skillPipeline';
import { ActionGaugeEngine } from '../../domain/skill/actionGauge';
import { ProficiencyEngine } from '../../domain/proficiency/proficiencyEngine';
import { resolveNarrativeText } from '../../data/resolveNarrativeText';
import { resolveMissionHarvestDrops, type HarvestDropItem } from '../../domain/mission/missionDropResolver';
import { db, type MissionSession } from '../db/inMemoryDb';
import type { TickIncidentInfo } from './incidentTrigger';

/**
 * Tick 完成時的廣播接收端。Fastify 版由 src/server/index.ts 在啟動時
 * 以 ws/hub 的 broadcastToMissionRoom 註冊；Worker／DO 版不註冊
 * （GameRoom DO 以自己的 sockets 廣播），預設不廣播。
 * [STEP6] 原本 advanceTick 尾端用動態 require('../ws/hub') 抓廣播函式，
 * 該寫法會把 fastify／ws 拖進 workerd bundle，故改為注入式。
 */
export type TickBroadcaster = (
  missionId: string,
  payload: {
    type: 'TICK_UPDATE';
    missionId: string;
    tick: number;
    completed: boolean;
    logs: string[];
    counts: TokenCounts;
  }
) => void;

export class TickScheduler {
  private static tickBroadcaster: TickBroadcaster | null = null;

  /** 註冊／清除 tick 廣播接收端（Fastify 啟動時註冊，見 src/server/index.ts）。 */
  static setTickBroadcaster(fn: TickBroadcaster | null): void {
    TickScheduler.tickBroadcaster = fn;
  }

  /**
   * Initialize a new mission session with token pool and participants
   */
  static createMissionSession(partyId: string, destination: string, maxTicks: number = 8): MissionSession {
    const party = db.parties.get(partyId);
    if (!party) {
      throw new Error(`Party ${partyId} not found`);
    }

    const pool = new PhaseTokenPool();
    // Seed initial tokens for the adventure zone
    for (let i = 1; i <= 3; i++) {
      pool.addToken({
        id: `enemy_sandworm_${i}`,
        category: 'entity',
        subType: 'enemy_normal',
        name: `普通沙蟲 #${i}`,
        damage: 10,
        hp: 20
      });
    }

    pool.addToken({
      id: 'enemy_lizard_init_1',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '狂暴沙漠蜥蜴 (搶攻)',
      damage: 15,
      hp: 30
    });

    for (let i = 1; i <= 2; i++) {
      pool.addToken({
        id: `env_heat_${i}`,
        category: 'environment',
        subType: 'env_negative',
        name: `高溫熱浪 #${i}`,
        intensity: 2
      });
    }

    pool.addToken({
      id: 'env_whiteboard_1',
      category: 'environment',
      subType: 'whiteboard',
      name: '未探索遺跡深處'
    });

    const sessionId = `mission_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const session: MissionSession = {
      id: sessionId,
      partyId,
      destination,
      currentTick: 0,
      maxTicks,
      status: 'in_progress',
      pool,
      logs: [`[開始冒險] 隊伍出發前往「${destination}」，初始探索代幣池已生成。`],
      createdAt: new Date().toISOString(),
      lastTickAt: new Date().toISOString()
    };

    db.missions.set(sessionId, session);
    return session;
  }

  /**
   * Advance a single 15-minute tick for a mission session (Fastify 行程內版：
   * 讀全域 db，跑完後經注入的 broadcaster 廣播）。
   */
  static advanceTick(session: MissionSession): {
    tick: number;
    completed: boolean;
    logs: string[];
    settlementTokens: Record<string, number>;
    /** [第 3 項後續] 行程內版不建事件，恆為 null（事件接線只在 DO 版）。 */
    incident: TickIncidentInfo | null;
  } {
    const party = db.parties.get(session.partyId);
    if (!party) {
      throw new Error(`Party ${session.partyId} not found`);
    }

    const result = TickScheduler.advanceTickWithData(session, party, db.characters);

    const broadcaster = TickScheduler.tickBroadcaster;
    if (broadcaster) {
      try {
        broadcaster(session.id, {
          type: 'TICK_UPDATE',
          missionId: session.id,
          tick: result.tick,
          completed: result.completed,
          logs: result.logs,
          counts: result.counts
        });
      } catch {
        // ignore if WS broadcast fails
      }
    }

    return {
      tick: result.tick,
      completed: result.completed,
      logs: result.logs,
      settlementTokens: result.settlementTokens,
      incident: result.incident
    };
  }

  /**
   * 純 tick 核心（[STEP6] Durable Objects 版）：
   * 不碰全域 db、不廣播。輸入是由呼叫端（GameRoom DO）從 D1 載入的
   * session／party／characters，輸出寫回呼叫端傳入的同一批物件
   * （session 原地更新；characters 的 skills 熟練度原地更新，
   * 呼叫端負責把變更寫回 D1）。
   */
  static advanceTickWithData(
    session: MissionSession,
    party: Party,
    characters: Map<string, any>
  ): {
    tick: number;
    completed: boolean;
    logs: string[];
    settlementTokens: Record<string, number>;
    counts: TokenCounts;
    /**
     * [第 3 項後續] 突發事件資訊。純 tick 核心不碰 D1、不建 VotingEvent，
     * 故此處恆為 null；GameRoom.advanceOneTick 在 tick 完成後以
     * incidentTrigger.evaluateIncidentAfterTick 評估並填入（觸發時建
     * VotingEvent 列、寫 log、廣播）。
     */
    incident: TickIncidentInfo | null;
    personalScores: Record<string, PersonalScore>;
    harvestedDrops: HarvestDropItem[];
  } {
    if (session.status !== 'in_progress') {
      throw new Error(`Mission ${session.id} is not in progress (status: ${session.status})`);
    }

    session.currentTick += 1;
    const tickLogs: string[] = [`=== 第 ${session.currentTick} 輪結算 (Tick ${session.currentTick}/${session.maxTicks}) ===`];
    const commission = session.commissionId ? SEEDED_COMMISSIONS.find(c => c.id === session.commissionId) : undefined;
    const shouldWork = Boolean(commission?.types?.includes('gathering') || session.pool.getResources().length > 0 || session.pool.getAllTokens().some(t => t.subType === 'enemy_defeated'));
    const mid = (r: { min: number; max: number; bonusPercent: number }) => Math.floor(((r.min + r.max) / 2) * (1 + r.bonusPercent));

    // Build participant plans from characters
    const participants: ParticipantPlan[] = party.members.map((member) => {
      const char = characters.get(member.characterId);
      const thresholds = (char as any)?.skillThresholds || {};
      const formulaSlots = (char as any)?.formulaSlots || [null, null, null];

      const hp = char?.combatStats?.maxHp || 100;
      const maxHp = char?.combatStats?.maxHp || 100;
      const mp = char?.combatStats?.maxMp || 50;
      const maxMp = char?.combatStats?.maxMp || 50;

      const evalContext: FormulaEvaluationContext = {
        selfHpPct: Math.round((hp / maxHp) * 100),
        mpPct: Math.round((mp / maxMp) * 100),
        enemyCount: session.pool.getEnemies().length,
        allyHpMinPct: 100,
        formulaSlots
      };

      // Check skill threshold triggers
      for (const [skId, th] of Object.entries(thresholds)) {
        if (th && ThresholdEvaluator.evaluate(th as any, evalContext)) {
          // Threshold condition passed for configured skill
          break;
        }
      }
      let actionName: ActionType = 'combat';
      if (member.role === 'vanguard') actionName = 'combat';
      else if (member.role === 'scout' || member.role === 'guerrilla') actionName = 'search';
      else if (member.role === 'support' || member.role === 'aider') actionName = 'support';
      else if (member.role === 'dps' || member.role === 'rearguard') actionName = 'combat';

      const mappedRole: JobRole =
        member.role === 'scout' || member.role === 'dps' || member.role === 'guerrilla'
          ? 'guerrilla'
          : member.role === 'support' || member.role === 'aider'
            ? 'aider'
            : member.role === 'rearguard'
              ? 'rearguard'
              : 'vanguard';
      const effective = char?.attributes ? calculateEffectiveCharacterStats(char, TALENTS_BY_ID) : undefined;
      const derived = effective?.combatStats;
      const effAttrs = effective?.effectiveAttributes ?? char?.attributes;

      const snapshotSkills = session.memberSnapshots?.[member.characterId]?.equippedSkills;
      const liveEquipped = ((char?.equippedSkills ?? []) as Array<{ skillId?: string } | string>)
        .map((s) => (typeof s === 'string' ? s : String(s?.skillId ?? '')))
        .filter((id) => id.length > 0);
      const liveLearned = ((char?.learnedSkills ?? []) as string[]).filter((id) => typeof id === 'string' && id.length > 0);
      const equippedSkillIds = snapshotSkills ?? (liveEquipped.length > 0 ? liveEquipped : liveLearned);

      const snapshotItems = session.memberSnapshots?.[member.characterId]?.equippedItems;
      const liveEquippedItems = ((char?.equippedItems ?? []) as Array<{ itemId?: string } | string>)
        .map((it) => (typeof it === 'string' ? it : String(it?.itemId ?? '')))
        .filter((id) => id.length > 0);
      const equippedItemIds = snapshotItems ?? liveEquippedItems;

      return {
        characterId: member.characterId,
        name: member.name,
        role: mappedRole,
        actions: shouldWork ? [actionName, 'work'] : [actionName],
        equippedSkillIds,
        equippedItemIds,
        attackStats: derived ? { melee: mid(derived.meleeAtk), ranged: mid(derived.rangedAtk), magic: mid(derived.magicAtk) } : undefined,
        pouchItems: Array.isArray((char as any)?.pouchItems) ? (char as any).pouchItems : undefined,
        drawCapacity: 2,
        hp: derived?.maxHp ?? char?.combatStats?.maxHp ?? 100,
        maxHp: derived?.maxHp ?? char?.combatStats?.maxHp ?? 100,
        mp: derived?.maxMp ?? char?.combatStats?.maxMp ?? 50,
        maxMp: derived?.maxMp ?? char?.combatStats?.maxMp ?? 50,
        stats: {
          STR: effAttrs?.STR || 10,
          AGI: effAttrs?.AGI || 10,
          VIT: effAttrs?.VIT || 10,
          INT: effAttrs?.INT || 10,
          DEX: effAttrs?.DEX || 10,
          LUK: effAttrs?.LUK || 10,
          SPR: effAttrs?.SPR || 10
        }
      };
    });

    const tickContext: TickContext = {
      tickIndex: session.currentTick,
      totalTicks: session.maxTicks,
      phaseId: 'phase_active',
      pool: session.pool,
      participants
    };

    const preTickResources = new Map<string, string>();
    for (const res of session.pool.getResources()) {
      if (res.resourceItemId) preTickResources.set(res.id, res.resourceItemId);
    }
    const preTickAliveEnemies = new Map<string, string>();
    for (const ent of session.pool.getEntityTokens()) {
      if (ent.subType === 'enemy_normal' || ent.subType === 'enemy_initiative') {
        preTickAliveEnemies.set(ent.id, ent.monsterCanonicalId ?? ent.id);
      }
    }

    // Execute 5-step pipeline on current pool
    const pipelineResult = TickPipeline.executeTick(tickContext);
    tickLogs.push(...pipelineResult.logs);

    const postTokenById = new Map(session.pool.getAllTokens().map((t) => [t.id, t]));
    const gatheredResourceItemIds: string[] = [];
    for (const [resId, itemId] of preTickResources) {
      if (!postTokenById.has(resId)) {
        gatheredResourceItemIds.push(itemId);
      }
    }
    const defeatedMonsterIds: string[] = [];
    for (const [enemyId, canonicalId] of preTickAliveEnemies) {
      const after = postTokenById.get(enemyId);
      if (!after || (after.category === 'entity' && after.subType === 'enemy_defeated')) {
        defeatedMonsterIds.push(canonicalId);
      }
    }
    const partySkillIds: string[] = [];
    for (const member of party.members) {
      const char = characters.get(member.characterId);
      const equipped = (char?.equippedSkills ?? []) as Array<{ skillId?: string } | string>;
      for (const s of equipped) {
        const sid = typeof s === 'string' ? s : s?.skillId;
        if (sid) partySkillIds.push(sid);
      }
    }
    const harvestedDrops = resolveMissionHarvestDrops({
      defeatedMonsterIds,
      gatheredResourceItemIds,
      partySkillIds
    });

    // Update participant HP from tick results
    for (const p of participants) {
      const score = pipelineResult.personalScores?.[p.characterId];
      if (score && score.hpLost) {
        p.hp = Math.max(0, p.hp - score.hpLost);
      }
    }

    // Pandora usage-based proficiency increments (only for learned & equipped skills)
    for (const p of participants) {
      const char = characters.get(p.characterId);
      if (char) {
        const equipped = (char.equippedSkills ?? []) as Array<{ skillId: string } | string>;
        const learned = new Set<string>([
          ...(char.learnedSkills ?? []),
          ...Object.keys(char.skills ?? {})
        ]);
        const skillId = equipped
          .map((s) => (typeof s === 'string' ? s : s.skillId))
          .find((id) => learned.has(id));
        if (!skillId) continue;

        const skillName = resolveNarrativeText(`{{skill:${skillId}}}`);
        const currentProf = (char.skills || {})[skillId] || 1;
        const record = {
          skillId,
          name: skillName,
          rank: 1,
          currentProficiency: currentProf,
          maxProficiencyForRank: 100,
          totalUses: 10,
          unlockedMastery: false
        };
        const category = p.actions[0] === 'combat' ? 'attack' : p.actions[0] === 'support' ? 'support' : 'recon';
        const profResult = ProficiencyEngine.recordUsage(char, record, true, category);
        if (!char.skills) char.skills = {};
        char.skills[skillId] = profResult.newProficiency;
        if (profResult.gainedProficiency > 0) {
          tickLogs.push(`[系統] ${char.name} 獲得「${skillName} (${skillId})」，技能熟練度增加 ${profResult.gainedProficiency.toFixed(1)}`);
        }
      }
    }

    // Rollover residual enemies / hazards to next tick
    const nextPool = session.pool.rollOver();
    session.pool = nextPool;
    const nextCounts = nextPool.getCounts();
    tickLogs.push(`[委託] 進入下一階段 [敵對標記: ${nextCounts.enemiesRemaining}, 環境標記: ${nextCounts.negativeEnvRemaining}]`);

    session.logs.push(...tickLogs);
    session.lastTickAt = new Date().toISOString();

    // Check if mission reached max ticks or party was defeated
    const allDefeated = participants.every(p => p.hp <= 0);
    const completed = session.currentTick >= session.maxTicks || allDefeated;
    const finalCounts = session.pool.getCounts();
    if (allDefeated) {
      session.status = 'failed';
      const restUntil = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
      session.restUntil = restUntil;
      session.settlementMarkers = finalCounts.settlement;
      session.logs.push(`[休養] 隊伍全滅，委託失敗。全員進入 2 小時休養期 (至 ${restUntil})。`);
    } else if (completed) {
      session.status = 'completed';
      session.settlementMarkers = finalCounts.settlement;
      session.logs.push(`[委託] 委託完成。結算標記：${JSON.stringify(session.settlementMarkers)}`);
    }

    return {
      tick: session.currentTick,
      completed,
      logs: tickLogs,
      settlementTokens: finalCounts.settlement,
      counts: finalCounts,
      incident: null,
      personalScores: pipelineResult.personalScores,
      harvestedDrops
    };
  }
}
