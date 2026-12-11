import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import type { MasterCommission } from '../../server/db/gameData';

describe('Slice 02: MOVE Phase Work Action Yielding Diligence via Environment Execute', () => {
  it('should execute active environment tokens and produce diligence during MOVE phase without harvesting resources', () => {
    const player = createCharacter('亞倫', 'human', 'commoner');

    const moveCommission: MasterCommission = {
      id: 'comm_test_move_work',
      title: '荒野探路作業',
      description: '清理沿途障礙與沼澤。',
      category: 'gathering',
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
            environmentHazards: ['env_muddy_swamp'],
            revealedResources: ['res_wood']
          }
        }
      ]
    };

    const result = UnifiedMissionEngine.executeCommission(
      moveCommission,
      player,
      [],
      { 1: ['作業'] },
      'center'
    );

    expect(result.success).toBe(true);
    const tick1 = result.tickStates[0];
    expect(tick1).toBeDefined();

    // In MOVE phase, work should execute active environment, yielding diligence
    expect(tick1.settlementMarks.diligence).toBeGreaterThanOrEqual(1);
    // Active environments should be cleared/executed
    expect(tick1.activeEnvironments.length).toBe(0);
    // Resources should NOT be harvested during MOVE phase
    expect(result.gatheredItems.length).toBe(0);
  });
});
