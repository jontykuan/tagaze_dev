import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import type { MasterCommission } from '../../server/db/gameData';

describe('Slice 03: OBJECTIVE Phase Work Harvest Yielding Harvest & Passive 1:1 Greed', () => {
  it('should yield harvest marks and passively generate 1:1 greed marks when resources are gathered in OBJECTIVE phase', () => {
    const player = createCharacter('雷恩', 'human', 'commoner');

    const harvestCommission: MasterCommission = {
      id: 'comm_test_objective_harvest',
      title: '林地資源採集',
      description: '採集目標林區的珍貴木料。',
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
            revealedResources: ['res_wood', 'res_wood']
          }
        }
      ]
    };

    const result = UnifiedMissionEngine.executeCommission(
      harvestCommission,
      player,
      [],
      { 2: ['作業'] },
      'center'
    );

    expect(result.success).toBe(true);
    expect(result.gatheredItems.length).toBe(2);

    const tick1 = result.tickStates[0];
    expect(tick1).toBeDefined();

    // In OBJECTIVE phase, work harvest yields harvest marks
    expect(tick1.settlementMarks.harvest).toBeGreaterThanOrEqual(2);
    // Passive greed is generated 1:1 with gathered items count
    expect(tick1.settlementMarks.greed).toBe(2);
  });
});
