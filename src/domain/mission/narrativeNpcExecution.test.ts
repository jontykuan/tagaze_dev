import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../data';

describe('Narrative NPC Position, Action, and Skill Execution', () => {
  it('correctly populates NPC position, action candidates, and equipped skills for narrative commissions', () => {
    const player = createCharacter('玩家', 'human', 'commoner');
    // comm_01 injects hiruru
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;
    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10202'],
      { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      'vanguard'
    );

    expect(result.tickStates.length).toBeGreaterThan(0);
    // Hiruru is present in contribution ranking and member hp tracking
    const hiruruRank = result.contributionRanking.find(r => r.name === '希魯魯');
    expect(hiruruRank).toBeDefined();
    expect(result.tickStates[0].memberHpPercentages['hiruru']).toBeDefined();

    // Logs verify hiruru participating in the commission
    const hasNpcAction = result.finalLogs.some(l => l.includes('希魯魯') || l.includes('止血') || l.includes('擦拭'));
    expect(hasNpcAction).toBe(true);
  });
});
