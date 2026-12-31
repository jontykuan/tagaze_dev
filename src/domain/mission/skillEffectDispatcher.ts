import type {
  MasterSkill,
  SkillEffectPrimitive,
  TokenEntityCategory
} from '../../data/skills';
import type { PartyPosition, TacticalAction } from './tacticsValidator';
import type { ActionType, JobRole, ParticipantPlan } from '../engine/types';
import type { PhaseTokenPool } from '../pool/tokenPool';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';
import { executeSkillDamage } from './skillDamageExecutor';
import { executeSkillCleanse, executeSkillHeal, executeSkillShield } from './skillSupportExecutor';
import {
  executeSkillApplyAttachment,
  executeSkillDisposeToken
} from './skillAttachmentAndDisposalExecutor';

export interface TickSkillRuntimeState {
  pool: PhaseTokenPool;
  participants: ParticipantPlan[];
  shieldPool: Record<string, number>;
  attachmentsByCharId: Record<string, ActiveAttachmentInstance[]>;
  tauntTargetId?: string;
  guardInterceptorId?: string;
  controlledEnemyIds: Set<string>;
  interferenceOffset: number;
  workProgressBonus: number;
  activeHarvesterIds: Set<string>;
  activeGathererIds: Set<string>;
  combatBonusByCharId: Record<string, number>;
}

export interface TickSkillExecutionOutcome {
  executedSkillIds: string[];
  damageDealt: number;
  healingDone: number;
  shieldGranted: number;
  logs: string[];
}

const ACTION_TO_TACTICAL: Record<ActionType, TacticalAction> = {
  combat: 'counter',
  search: 'scout',
  support: 'support',
  work: 'work'
};

export function normalizeToCanonicalPosition(role: JobRole | string): PartyPosition {
  if (role === 'support' || role === 'aider') return 'aider';
  if (role === 'scout' || role === 'dps' || role === 'guerrilla') return 'guerrilla';
  if (role === 'rearguard') return 'rearguard';
  return 'vanguard';
}

export function createTickSkillRuntimeState(
  pool: PhaseTokenPool,
  participants: ParticipantPlan[]
): TickSkillRuntimeState {
  const shieldPool: Record<string, number> = {};
  const attachmentsByCharId: Record<string, ActiveAttachmentInstance[]> = {};
  const combatBonusByCharId: Record<string, number> = {};
  for (const p of participants) {
    shieldPool[p.characterId] = 0;
    attachmentsByCharId[p.characterId] = [];
    combatBonusByCharId[p.characterId] = 0;
  }
  return {
    pool,
    participants,
    shieldPool,
    attachmentsByCharId,
    controlledEnemyIds: new Set<string>(),
    interferenceOffset: 0,
    workProgressBonus: 0,
    activeHarvesterIds: new Set<string>(),
    activeGathererIds: new Set<string>(),
    combatBonusByCharId
  };
}

function skillMatchesPlan(skill: MasterSkill, plan: ParticipantPlan): boolean {
  const position = normalizeToCanonicalPosition(plan.role);
  if (skill.allowedPositions && skill.allowedPositions.length > 0) {
    if (!skill.allowedPositions.includes(position)) return false;
  }
  if (skill.allowedActions && skill.allowedActions.length > 0) {
    const planTactical = new Set(plan.actions.map((a) => ACTION_TO_TACTICAL[a]));
    const matchesAction = skill.allowedActions.some((act) => planTactical.has(act));
    if (!matchesAction) return false;
  }
  return true;
}

function applyDamageEffect(
  effect: Extract<SkillEffectPrimitive, { type: 'damage' }>,
  plan: ParticipantPlan,
  state: TickSkillRuntimeState
): number {
  const enemies = state.pool.getEnemies();
  if (enemies.length === 0) return 0;
  const targets = effect.targetScope === 'all_enemies' ? enemies : enemies.slice(0, effect.targetCount ?? 1);
  const baseAtk = plan.attackStats
    ? Math.max(plan.attackStats.melee, plan.attackStats.ranged, plan.attackStats.magic)
    : plan.stats.STR;
  let totalDealt = 0;
  for (const target of targets) {
    const res = executeSkillDamage(effect, plan.stats, baseAtk, {
      targetPreemptive: target.subType === 'enemy_initiative',
      targetHpLt50: target.maxHp ? (target.hp ?? 0) < target.maxHp * 0.5 : false
    });
    const hits = effect.hits ?? 1;
    const dmg = res.totalDamage * hits;
    target.hp = (target.hp ?? 30) - dmg;
    if (target.hp <= 0) target.subType = 'enemy_defeated';
    totalDealt += dmg;
  }
  return totalDealt;
}

function applySupportEffect(
  effect: Extract<SkillEffectPrimitive, { type: 'heal' | 'shield' | 'cleanse_attachment' }>,
  plan: ParticipantPlan,
  state: TickSkillRuntimeState,
  acc: { healingDone: number; shieldGranted: number }
): void {
  if (effect.type === 'heal') {
    const amount = executeSkillHeal(effect, plan.stats);
    const targets = effect.targetScope === 'all_allies'
      ? state.participants
      : [state.participants.reduce((lo, cur) => (cur.hp / cur.maxHp < lo.hp / lo.maxHp ? cur : lo), plan)];
    for (const t of targets) {
      t.hp = Math.min(t.maxHp, t.hp + amount);
      acc.healingDone += amount;
    }
    return;
  }
  if (effect.type === 'shield') {
    const amount = executeSkillShield(effect, plan.stats);
    const targets = effect.targetScope === 'all_allies' ? state.participants : [plan];
    for (const t of targets) {
      state.shieldPool[t.characterId] = (state.shieldPool[t.characterId] ?? 0) + amount;
      acc.shieldGranted += amount;
    }
    return;
  }
  const current = state.attachmentsByCharId[plan.characterId] ?? [];
  const cleansed = executeSkillCleanse(effect, current);
  state.attachmentsByCharId[plan.characterId] = cleansed.remaining;
}

function applyPoolEffect(
  effect: Extract<SkillEffectPrimitive, { type: 'dispose_token' | 'strip_preemptive' | 'reveal_blank' | 'handle_environment' }>,
  state: TickSkillRuntimeState
): void {
  if (effect.type === 'strip_preemptive') {
    const initiatives = state.pool.getEnemies(true).slice(0, effect.maxCount);
    for (const enemy of initiatives) {
      enemy.subType = 'enemy_normal';
    }
    return;
  }
  if (effect.type === 'reveal_blank') {
    const blanks = state.pool.getWhiteboards().slice(0, effect.baseCount);
    for (let i = 0; i < blanks.length; i++) {
      state.pool.removeToken(blanks[i].id);
      state.pool.addToken({
        id: `res_revealed_${blanks[i].id}`,
        category: 'entity',
        subType: 'revealed_resource',
        name: '探明資源點',
        isRare: false
      });
    }
    return;
  }
  if (effect.type === 'handle_environment') {
    const negs = state.pool.getNegativeEnvironmentTokens().slice(0, effect.maxCount);
    for (const env of negs) {
      state.pool.removeToken(env.id);
    }
    state.workProgressBonus += 1;
    return;
  }
  const counts: Record<TokenEntityCategory, number> = {
    blank: state.pool.getWhiteboards().length,
    resource: state.pool.getResources().length,
    carcass: state.pool.getEntityTokens().filter((e) => e.subType === 'enemy_defeated').length,
    environment: state.pool.getNegativeEnvironmentTokens().length,
    mechanism: 0
  };
  executeSkillDisposeToken(effect, counts);
}

function applyTacticalEffect(
  effect: SkillEffectPrimitive,
  plan: ParticipantPlan,
  state: TickSkillRuntimeState,
  acc: { damageDealt: number; healingDone: number; shieldGranted: number }
): void {
  switch (effect.type) {
    case 'damage':
      acc.damageDealt += applyDamageEffect(effect, plan, state);
      return;
    case 'heal':
    case 'shield':
    case 'cleanse_attachment':
      applySupportEffect(effect, plan, state, acc);
      return;
    case 'apply_attachment': {
      const current = state.attachmentsByCharId[plan.characterId] ?? [];
      state.attachmentsByCharId[plan.characterId] = executeSkillApplyAttachment(effect, current, 0);
      return;
    }
    case 'dispose_token':
    case 'strip_preemptive':
    case 'reveal_blank':
    case 'handle_environment':
      applyPoolEffect(effect, state);
      return;
    case 'taunt':
      state.tauntTargetId = plan.characterId;
      return;
    case 'intercept_guard':
      state.guardInterceptorId = plan.characterId;
      return;
    case 'control_enemy': {
      const enemies = state.pool.getEnemies().slice(0, effect.maxCount);
      for (const enemy of enemies) {
        state.controlledEnemyIds.add(enemy.id);
        (enemy as { controlledThisTick?: boolean }).controlledThisTick = true;
      }
      return;
    }
    case 'modify_action_gauge': {
      const delta = (effect.flatGaugeDelta ?? 0) + (effect.gaugeDeltaRate ?? 0);
      if (delta > 0) plan.drawCapacity += 1;
      return;
    }
    case 'offset_interference':
      state.interferenceOffset += effect.count;
      return;
    case 'passive_modifier': {
      const bonus = Object.values(effect.attributeModifiers ?? {}).reduce((s, v) => s + (v ?? 0), 0);
      state.combatBonusByCharId[plan.characterId] =
        (state.combatBonusByCharId[plan.characterId] ?? 0) + Math.max(1, bonus);
      return;
    }
    case 'execute_work_task':
      state.workProgressBonus += 1;
      return;
    case 'harvest_corpse':
      state.activeHarvesterIds.add(plan.characterId);
      return;
    case 'gather_resource':
      state.activeGathererIds.add(plan.characterId);
      return;
  }
}

export function dispatchParticipantSkills(
  plan: ParticipantPlan,
  skillsDb: readonly MasterSkill[],
  state: TickSkillRuntimeState
): TickSkillExecutionOutcome {
  const executedSkillIds: string[] = [];
  const logs: string[] = [];
  const acc = { damageDealt: 0, healingDone: 0, shieldGranted: 0 };
  const skillById = new Map(skillsDb.map((s) => [s.id, s]));

  for (const skillId of plan.equippedSkillIds ?? []) {
    const skill = skillById.get(skillId);
    if (!skill || !skill.effects || skill.effects.length === 0) continue;
    if (!skillMatchesPlan(skill, plan)) continue;

    for (const effect of skill.effects) {
      applyTacticalEffect(effect, plan, state, acc);
    }
    executedSkillIds.push(skill.id);
    logs.push(`[技能] ${plan.name} 發動【${skill.name}】(${skill.id})。`);
  }

  return {
    executedSkillIds,
    damageDealt: acc.damageDealt,
    healingDone: acc.healingDone,
    shieldGranted: acc.shieldGranted,
    logs
  };
}
