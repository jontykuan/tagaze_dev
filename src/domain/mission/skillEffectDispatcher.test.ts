import { describe, it, expect } from 'vitest';
import {
  createTickSkillRuntimeState,
  dispatchParticipantSkills
} from './skillEffectDispatcher';
import { TickPipeline } from '../engine/pipeline';
import { PhaseTokenPool } from '../pool/tokenPool';
import type { ParticipantPlan } from '../engine/types';
import type { MasterSkill } from '../../data/skills';

function makePlan(overrides: Partial<ParticipantPlan> = {}): ParticipantPlan {
  return {
    characterId: 'char_v1',
    name: 'VanguardHero',
    role: 'vanguard',
    actions: ['combat'],
    drawCapacity: 2,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    stats: { STR: 12, AGI: 10, VIT: 12, INT: 10, DEX: 10, LUK: 10, SPR: 10 },
    equippedSkillIds: [],
    ...overrides
  };
}

describe('wiring-01c: skillEffectDispatcher & TickPipeline skill integration', () => {
  it('Scenario 1: vanguard with taunt and shield absorbs 25 enemy counterattack damage with 0 HP loss and emits [技能] logs', () => {
    const tauntSkill: MasterSkill = {
      id: 'SK_TEST_TAUNT',
      name: '戰吼挑釁',
      trainer: '測試導師',
      priceSilver: 0,
      category: 'defense',
      description: '挑釁敵人',
      allowedPositions: ['vanguard'],
      allowedActions: ['counter'],
      effects: [{ type: 'taunt', durationTicks: 1 }]
    };
    const shieldSkill: MasterSkill = {
      id: 'SK_TEST_SHIELD',
      name: '鐵壁護盾',
      trainer: '測試導師',
      priceSilver: 0,
      category: 'defense',
      description: '賦予護盾',
      allowedPositions: ['vanguard'],
      allowedActions: ['counter'],
      effects: [
        {
          type: 'shield',
          targetScope: 'self',
          shieldAmount: { fixedValue: 30 }
        }
      ]
    };

    const pool = new PhaseTokenPool();
    pool.addToken({
      id: 'enemy_init_1',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '先攻魔狼',
      hp: 100,
      attackPower: 25
    });

    const vanguard = makePlan({
      characterId: 'char_van',
      name: '鐵盾前鋒',
      role: 'vanguard',
      actions: ['combat'],
      equippedSkillIds: ['SK_TEST_TAUNT', 'SK_TEST_SHIELD']
    });
    const ally = makePlan({
      characterId: 'char_ally',
      name: '後衛隊友',
      role: 'rearguard',
      actions: ['support']
    });

    const result = TickPipeline.executeTick({
      tickIndex: 1,
      totalTicks: 4,
      phaseId: 'phase_1',
      pool,
      participants: [ally, vanguard],
      skillsDb: [tauntSkill, shieldSkill]
    });

    expect(result.personalScores['char_van'].hpLost).toBe(0);
    expect(result.personalScores['char_ally'].hpLost).toBe(0);
    expect(vanguard.hp).toBe(100);
    const skillLogs = result.logs.filter((l) => l.includes('[技能]'));
    expect(skillLogs.length).toBeGreaterThanOrEqual(2);
    expect(skillLogs.some((l) => l.includes('戰吼挑釁'))).toBe(true);
    expect(skillLogs.some((l) => l.includes('鐵壁護盾'))).toBe(true);
  });

  it('Scenario 2: skill restricted to rearguard is skipped (0 executions) for vanguard', () => {
    const rearguardSkill: MasterSkill = {
      id: 'SK_REAR_ONLY',
      name: '後方援護射擊',
      trainer: '測試導師',
      priceSilver: 0,
      category: 'attack',
      description: '限後衛使用',
      allowedPositions: ['rearguard'],
      allowedActions: ['counter'],
      effects: [
        {
          type: 'damage',
          targetScope: 'single_enemy',
          range: 'ranged',
          scaling: { primaryStat: 'DEX', multiplier: 1.5 },
          sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 1, M: 0 } }
        }
      ]
    };

    const pool = new PhaseTokenPool();
    const vanguard = makePlan({
      role: 'vanguard',
      actions: ['combat'],
      equippedSkillIds: ['SK_REAR_ONLY']
    });
    const state = createTickSkillRuntimeState(pool, [vanguard]);
    const outcome = dispatchParticipantSkills(vanguard, [rearguardSkill], state);

    expect(outcome.executedSkillIds).toEqual([]);
    expect(outcome.logs).toEqual([]);
  });

  it('handles strip_preemptive, reveal_blank, control_enemy, and modify_action_gauge deterministically', () => {
    const pool = new PhaseTokenPool();
    pool.addToken({
      id: 'en_pre_1',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '先攻史萊姆',
      hp: 40,
      attackPower: 15
    });
    pool.addToken({
      id: 'wb_1',
      category: 'environment',
      subType: 'whiteboard',
      name: '未揭露區域'
    });

    const skills: MasterSkill[] = [
      {
        id: 'SK_STRIP',
        name: '破勢',
        trainer: '導師',
        priceSilver: 0,
        category: 'recon',
        description: '卸除先攻',
        allowedActions: ['scout'],
        effects: [{ type: 'strip_preemptive', targetScope: 'single_enemy', maxCount: 1 }]
      },
      {
        id: 'SK_REVEAL',
        name: '探明',
        trainer: '導師',
        priceSilver: 0,
        category: 'recon',
        description: '揭露白板',
        allowedActions: ['scout'],
        effects: [{ type: 'reveal_blank', baseCount: 1, scalingStat: 'AGI' }]
      },
      {
        id: 'SK_CTRL',
        name: '牽制',
        trainer: '導師',
        priceSilver: 0,
        category: 'defense',
        description: '控制敵人',
        allowedActions: ['scout'],
        effects: [{ type: 'control_enemy', targetScope: 'single_enemy', maxCount: 1 }]
      },
      {
        id: 'SK_AG',
        name: '疾行',
        trainer: '導師',
        priceSilver: 0,
        category: 'support',
        description: '提升行動槽',
        allowedActions: ['scout'],
        effects: [{ type: 'modify_action_gauge', targetScope: 'self', flatGaugeDelta: 10 }]
      }
    ];

    const scout = makePlan({
      role: 'guerrilla',
      actions: ['search'],
      drawCapacity: 2,
      equippedSkillIds: ['SK_STRIP', 'SK_REVEAL', 'SK_CTRL', 'SK_AG']
    });
    const state = createTickSkillRuntimeState(pool, [scout]);
    const outcome = dispatchParticipantSkills(scout, skills, state);

    expect(outcome.executedSkillIds).toEqual(['SK_STRIP', 'SK_REVEAL', 'SK_CTRL', 'SK_AG']);
    expect(pool.getEnemies(true).length).toBe(0);
    expect(pool.getWhiteboards().length).toBe(0);
    expect(state.controlledEnemyIds.has('en_pre_1')).toBe(true);
    expect(scout.drawCapacity).toBe(3);
  });
});
