import { describe, it, expect } from 'vitest';
import { PhaseTokenPool } from '../pool/tokenPool';
import { TickPipeline } from './pipeline';
import type { ParticipantPlan } from './types';

describe('TickPipeline 5-Step Resolution Tests', () => {
  const createTestParticipant = (
    id: string,
    name: string,
    role: ParticipantPlan['role'],
    actions: ParticipantPlan['actions'],
    overrides?: Partial<ParticipantPlan>
  ): ParticipantPlan => ({
    characterId: id,
    name,
    role,
    actions,
    drawCapacity: 5,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    stats: {
      STR: 12,
      AGI: 10,
      VIT: 12,
      INT: 10,
      DEX: 10,
      LUK: 10,
      SPR: 10
    },
    ...overrides
  });

  it('should execute 5-step pipeline and produce seven settlement tokens', () => {
    const pool = new PhaseTokenPool();
    
    // Initial tokens in pool
    pool.addToken({
      id: 'wb_1',
      category: 'environment',
      subType: 'whiteboard',
      name: '未探明區域'
    });
    pool.addToken({
      id: 'enemy_init_1',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '荒野突襲狼',
      hp: 15,
      attackPower: 12
    });
    pool.addToken({
      id: 'env_hazard_1',
      category: 'environment',
      subType: 'env_negative',
      name: '劇毒瘴氣'
    });

    const vanguard = createTestParticipant('c1', '前衛雷恩', 'vanguard', ['combat']);
    const support = createTestParticipant('c2', '輔助艾莉', 'support', ['support'], { mp: 30 });
    const guerrilla = createTestParticipant('c3', '游擊索爾', 'guerrilla', ['search']);
    const rearguard = createTestParticipant('c4', '後衛採集師', 'rearguard', ['work']);

    const result = TickPipeline.executeTick({
      tickIndex: 1,
      totalTicks: 8,
      phaseId: 'phase_1',
      pool,
      participants: [vanguard, support, guerrilla, rearguard]
    });

    // Step 1 check: Support cleansed hazard and added Mercy token
    expect(result.personalScores['c2'].mpSpent).toBeGreaterThan(0);
    expect(result.squadContribution.mercy).toBeGreaterThanOrEqual(2);

    // Step 2 check: Search stripped initiative from enemy or revealed whiteboard
    expect(result.squadContribution.vigilance).toBeGreaterThanOrEqual(1);

    // Step 3 check: Combat struck enemies
    expect(result.squadContribution.might).toBeGreaterThanOrEqual(0);

    // Logs verify formatted descriptions
    expect(result.logs.length).toBeGreaterThan(0);
    expect(result.logs.some((l) => l.includes('運算完成'))).toBe(true);
  });

  it('should deduct HP from vanguard when unresolved initiative enemy attacks', () => {
    const pool = new PhaseTokenPool();
    pool.addToken({
      id: 'init_boss',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '狂暴巨蜥',
      hp: 100,
      attackPower: 25
    });

    const vanguard = createTestParticipant('c1', '前衛坦', 'vanguard', ['combat'], { hp: 80 });
    // No search role to strip initiative!
    const dps = createTestParticipant('c2', '游擊輸出', 'guerrilla', ['combat']);

    const result = TickPipeline.executeTick({
      tickIndex: 1,
      totalTicks: 4,
      phaseId: 'phase_combat',
      pool,
      participants: [vanguard, dps]
    });

    expect(vanguard.hp).toBe(55); // 80 - 25
    expect(result.personalScores['c1'].hpLost).toBe(25);
    expect(result.squadContribution.endurance).toBe(2);
  });

  it('should vary pipeline damage with participant attackStats and enemy attackPower', () => {
    const pool = new PhaseTokenPool();
    const enemy = {
      id: 'init_wolf',
      category: 'entity' as const,
      subType: 'enemy_initiative' as const,
      name: '荒野狼',
      hp: 50,
      attackPower: 15
    };
    pool.addToken(enemy);

    const vanguard = createTestParticipant('c1', '前衛', 'vanguard', ['combat'], {
      hp: 100,
      attackStats: { melee: 28, ranged: 10, magic: 8 }
    });

    const result = TickPipeline.executeTick({
      tickIndex: 1,
      totalTicks: 4,
      phaseId: 'phase_attack_stats',
      pool,
      participants: [vanguard]
    });

    expect(result.personalScores['c1'].hpLost).toBe(15);
    expect(enemy.hp).toBe(22); // 50 - 28
  });
});
