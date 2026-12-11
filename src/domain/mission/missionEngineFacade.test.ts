import { describe, it, expect } from 'vitest';
import { missionEngineFacade } from './missionEngineFacade';
import { MasterCommission } from '../../data';
import { Character } from '../character/types';

describe('MissionEngineFacade', () => {
  const dummyCommission: MasterCommission = {
    id: 'comm_facade_test',
    title: '門面測試任務',
    rank: 'D',
    
    client: '測試冒險者公會',
    location: '測試林地',
    type: 'explore',
    description: '測試任務門面之用',
    rewards: {
      silver: 100,
      exp: 50,
      guildPoints: 10
    },
    baseTicks: 3,
    environmentToken: 'none',
    maxFatigue: 100,
    requiredRoles: {
      vanguard: 1
    }
  };

  const dummyCharacter: any = {
    id: 'char_facade_tester',
    name: '測試門面冒險者',
    level: 3,
    gender: 'female',
    race: 'human',
    attributes: {
      STR: 12,
      AGI: 14,
      VIT: 10,
      INT: 8,
      DEX: 12,
      LUK: 10,
      SPR: 10
    },
    hp: 120,
    maxHp: 120,
    mp: 40,
    maxMp: 40
  };

  it('evaluates gauge cost via facade consumeGauge', () => {
    const skills = [
      { id: 'sk_quick_stab', cost: 20, actionTags: ['counter'] as const }
    ];
    // With 20% modifier discount (-0.20): floor(20 * 0.8) = 16
    const result = missionEngineFacade.consumeGauge(50, 'counter', skills, -0.2);
    expect(result.executedSkillIds).toContain('sk_quick_stab');
    expect(result.remainingGauge).toBe(50 - 16);
  });

  it('validates tactical actions and evaluates party tactics via facade', () => {
    // Vanguard move allowed: scout, counter
    const validAction = missionEngineFacade.validateAction('move', 'vanguard', 'scout');
    expect(validAction.isValid).toBe(true);

    const invalidAction = missionEngineFacade.validateAction('move', 'vanguard', 'work');
    expect(invalidAction.isValid).toBe(false);

    const evalResult = missionEngineFacade.evaluateTactics({
      members: [
        {
          id: 'mem_1',
          position: 'vanguard',
          actions: { move: 'scout', execution: 'counter' }
        }
      ]
    });
    expect(evalResult.canDepart).toBe(true);
    expect(evalResult.invalidMemberIds).toHaveLength(0);
  });

  it('runs complete mission simulation via facade', () => {
    const result = missionEngineFacade.runMissionSimulation({
      commission: dummyCommission,
      playerCharacter: dummyCharacter
    });

    expect(result.isValidTactics).toBe(true);
    expect(result.commissionResult).toBeDefined();
    expect(result.totalLogsCount).toBeGreaterThan(0);
  });
});
