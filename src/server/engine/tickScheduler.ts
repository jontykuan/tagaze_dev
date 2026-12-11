import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import { TickPipeline } from '../../domain/engine/pipeline';
import type { ParticipantPlan, TickContext, ActionType, JobRole } from '../../domain/engine/types';
import { ThresholdEvaluator, type FormulaEvaluationContext } from '../../domain/skill/thresholdEvaluator';
import { SkillPipeline } from '../../domain/skill/skillPipeline';
import { ActionGaugeEngine } from '../../domain/skill/actionGauge';
import { ProficiencyEngine } from '../../domain/proficiency/proficiencyEngine';
import { db, type MissionSession } from '../db/inMemoryDb';

export class TickScheduler {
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
   * Advance a single 15-minute tick for a mission session
   */
  static advanceTick(session: MissionSession): {
    tick: number;
    completed: boolean;
    logs: string[];
    settlementTokens: Record<string, number>;
  } {
    if (session.status !== 'in_progress') {
      throw new Error(`Mission ${session.id} is not in progress (status: ${session.status})`);
    }

    const party = db.parties.get(session.partyId);
    if (!party) {
      throw new Error(`Party ${session.partyId} not found`);
    }

    session.currentTick += 1;
    const tickLogs: string[] = [`=== 第 ${session.currentTick} 輪結算 (Tick ${session.currentTick}/${session.maxTicks}) ===`];

    // Build participant plans from characters
    const participants: ParticipantPlan[] = party.members.map((member) => {
      const char = db.characters.get(member.characterId);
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
      else if (member.role === 'scout') actionName = 'search';
      else if (member.role === 'support') actionName = 'support';
      else if (member.role === 'dps') actionName = 'combat';

      const mappedRole: JobRole = (member.role === 'scout' ? 'guerrilla' : member.role === 'dps' ? 'guerrilla' : member.role === 'support' ? 'support' : 'vanguard') as JobRole;

      return {
        characterId: member.characterId,
        name: member.name,
        role: mappedRole,
        actions: [actionName],
        drawCapacity: 2,
        hp: char?.combatStats?.maxHp ?? 100,
        maxHp: char?.combatStats?.maxHp ?? 100,
        mp: char?.combatStats?.maxMp ?? 50,
        maxMp: char?.combatStats?.maxMp ?? 50,
        stats: {
          STR: char?.attributes.STR || 10,
          AGI: char?.attributes.AGI || 10,
          VIT: char?.attributes.VIT || 10,
          INT: char?.attributes.INT || 10,
          DEX: char?.attributes.DEX || 10,
          LUK: char?.attributes.LUK || 10,
          SPR: char?.attributes.SPR || 10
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

    // Execute 5-step pipeline on current pool
    const pipelineResult = TickPipeline.executeTick(tickContext);
    tickLogs.push(...pipelineResult.logs);

    // Update participant HP from tick results
    for (const p of participants) {
      const score = pipelineResult.personalScores?.[p.characterId];
      if (score && score.hpLost) {
        p.hp = Math.max(0, p.hp - score.hpLost);
      }
    }

    // Pandora usage-based proficiency increments
    for (const p of participants) {
      const char = db.characters.get(p.characterId);
      if (char) {
        const skillId = p.actions[0] === 'combat' ? 'SK10102' : p.actions[0] === 'support' ? 'SK30102' : 'SK40103';
        const currentProf = (char.skills || {})[skillId] || 1;
        const record = {
          skillId,
          name: skillId,
          rank: 1,
          currentProficiency: currentProf,
          maxProficiencyForRank: 100,
          totalUses: 10,
          unlockedMastery: false
        };
        const category = p.actions[0] === 'combat' ? 'attack' : p.actions[0] === 'support' ? 'support' : 'recon';
        const profResult = ProficiencyEngine.recordUsage(char, record, true, category);
        (char.skills || {})[skillId] = profResult.newProficiency;
        if (profResult.gainedProficiency > 0) {
          tickLogs.push(`[系統] ${char.name} 獲得「${skillId}」，技能熟練度增加 ${profResult.gainedProficiency.toFixed(1)}`);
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

    // Broadcast authoritative tick result to all subscribers in the mission room
    try {
      const { broadcastToMissionRoom } = require('../ws/hub');
      broadcastToMissionRoom(session.id, {
        type: 'TICK_UPDATE',
        missionId: session.id,
        tick: session.currentTick,
        completed,
        logs: tickLogs,
        counts: finalCounts
      });
    } catch {
      // ignore if WS module is loading
    }

    return {
      tick: session.currentTick,
      completed,
      logs: tickLogs,
      settlementTokens: finalCounts.settlement
    };
  }
}
