import { describe, it, expect } from 'vitest';
import { executeSkillDamage, DamageExecutionResult } from './skillDamageExecutor';
import { SkillDamageEffect } from '../../data/skills';

describe('Skill Effect Damage and SBPM Executor (Ticket 01 & 06)', () => {
  it('calculates scaled damage and distributes across SBPM spectrum', () => {
    const effect: SkillDamageEffect = {
      type: 'damage',
      targetScope: 'single_enemy',
      range: 'melee',
      scaling: { primaryStat: 'STR', multiplier: 1.5, baseValue: 20 },
      sbpmMode: { mode: 'fixed', spectrum: { S: 0.5, B: 0.5, P: 0, M: 0 } }
    };

    const stats = { STR: 20, DEX: 10, AGI: 10, INT: 10, VIT: 10, SPR: 10, LUK: 10 };
    const baseAtk = 10;
    // raw = (baseAtk + STR) * multiplier + baseValue = (10 + 20) * 1.5 + 20 = 45 + 20 = 65
    const result: DamageExecutionResult = executeSkillDamage(effect, stats, baseAtk);

    expect(result.totalDamage).toBe(65);
    expect(result.spectrum.S).toBe(32.5);
    expect(result.spectrum.B).toBe(32.5);
    expect(result.spectrum.P).toBe(0);
    expect(result.spectrum.M).toBe(0);
  });

  it('applies bonus multiplier when target race matches', () => {
    const effect: SkillDamageEffect = {
      type: 'damage',
      targetScope: 'single_enemy',
      range: 'melee',
      scaling: { primaryStat: 'STR', multiplier: 1.0 },
      sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1, P: 0, M: 0 } },
      conditionalMultiplier: {
        condition: 'target_race',
        targetRaces: ['昆蟲', '無機物'],
        factor: 1.55
      }
    };
    const stats = { STR: 10, DEX: 10, AGI: 10, INT: 10, VIT: 10, SPR: 10, LUK: 10 };
    const baseAtk = 10; // stat + baseAtk = 20
    const matchResult = executeSkillDamage(effect, stats, baseAtk, { targetRace: '昆蟲' });
    expect(matchResult.totalDamage).toBe(Math.round(20 * 1.55)); // 31

    const noMatchResult = executeSkillDamage(effect, stats, baseAtk, { targetRace: '野獸' });
    expect(noMatchResult.totalDamage).toBe(20);
  });

  it('applies bonus multiplier when target element matches', () => {
    const effect: SkillDamageEffect = {
      type: 'damage',
      targetScope: 'single_enemy',
      range: 'ranged',
      scaling: { primaryStat: 'INT', multiplier: 1.0 },
      sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1 } },
      conditionalMultiplier: {
        condition: 'target_element',
        targetElements: ['dark'],
        factor: 1.5
      }
    };
    const stats = { STR: 10, DEX: 10, AGI: 10, INT: 20, VIT: 10, SPR: 10, LUK: 10 };
    const baseAtk = 0; // stat = 20
    const matchResult = executeSkillDamage(effect, stats, baseAtk, { targetElement: 'dark' });
    expect(matchResult.totalDamage).toBe(30);

    const noMatchResult = executeSkillDamage(effect, stats, baseAtk, { targetElement: 'water' });
    expect(noMatchResult.totalDamage).toBe(20);
  });
});
