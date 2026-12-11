import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import type { MasterCommission } from '../../server/db/gameData';

describe('Slice 06: 100% Zero-Clearance Token Roll-Over Between Phases', () => {
  it('should roll over surviving enemies and residual environments from Phase 1 into Phase 2', () => {
    const player = createCharacter('雷恩', 'human', 'commoner');

    const twoPhaseCommission: MasterCommission = {
      id: 'comm_test_rollover',
      title: '連續涉險行軍',
      description: '測試跨階段怪物與環境標記全量滾入。',
      category: 'hunting',
      difficultyLevel: 1,
      minLevel: 1,
      maxLevel: 10,
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 50,
      phases: [
        {
          phaseIndex: 1,
          phaseName: '去程移動',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: ['token_sand_worm_1'], // high HP monster that won't die in 1 search tick
            environmentHazards: ['env_darkness']
          }
        },
        {
          phaseIndex: 2,
          phaseName: '任務目標',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: ['token_hare_1']
          }
        }
      ]
    };

    // Both phases action configured as 'search' (won't attack or harvest)
    const result = UnifiedMissionEngine.executeCommission(
      twoPhaseCommission,
      player,
      [],
      { 1: ['搜索'], 2: ['搜索'] },
      'vanguard'
    );

    expect(result.tickStates.length).toBe(2);

    const tick1 = result.tickStates[0];
    const tick2 = result.tickStates[1];

    // Tick 1 has 1 sand worm and 1 darkness environment
    expect(tick1.activeMonsters.length).toBe(1);
    expect(tick1.activeEnvironments.length).toBe(1);

    // Tick 2: Since sand worm survived and darkness was not executed, they roll over!
    // Plus tick 2 spawns 1 hare -> total activeMonsters should be 2, activeEnvironments should be 1
    expect(tick2.activeMonsters.length).toBe(2);
    expect(tick2.activeEnvironments.length).toBe(1);
  });
});
