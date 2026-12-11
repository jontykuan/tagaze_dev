import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import type { MasterCommission } from '../../server/db/gameData';

describe('Slice 04: Work Skill Greed -> Temperance Conversion', () => {
  it('should convert greed marks to temperance marks when a working member possesses preservation skills', () => {
    const player = createCharacter('索恩', 'human', 'commoner');

    const preservationCommission: MasterCommission = {
      id: 'comm_test_preservation',
      title: '封存採集作業',
      description: '採集並封存資源以消除氣味。',
      category: 'gathering',
      difficultyLevel: 1,
      minLevel: 1,
      maxLevel: 10,
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 50,
      phases: [
        {
          phaseIndex: 2,
          phaseName: '任務目標',
          ticksCount: 1,
          spawnMatrix: {
            revealedResources: ['res_wood', 'res_wood', 'res_wood']
          }
        }
      ]
    };

    // Possesses 'SK50107'
    const result = UnifiedMissionEngine.executeCommission(
      preservationCommission,
      player,
      ['SK50107'],
      { 2: ['作業'] },
      'center'
    );

    expect(result.success).toBe(true);
    const tick1 = result.tickStates[0];
    expect(tick1).toBeDefined();

    // 2 resources harvested -> 2 greed generated, then preservation converts up to 2 greed into temperance
    expect(tick1.settlementMarks.temperance).toBeGreaterThanOrEqual(1);
    expect(tick1.settlementMarks.greed).toBeLessThan(result.gatheredItems.length);
  });
});
