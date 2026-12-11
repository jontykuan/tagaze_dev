import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../data';

describe('UnifiedMissionEngine Scout Step (Ticket 03)', () => {
  it('executes scout skill to strip initiative and records actionId', () => {
    const player = createCharacter('斥侯', 'human', 'commoner');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK40101'],
      { 1: ['搜索'], 2: ['搜索'], 3: ['搜索'] },
      'guerrilla'
    );

    expect(result.success).toBe(true);
    const scoutEvent = result.logEvents.find(e => e.type === 'SEARCH_STRIP_INITIATIVE' && e.actorId === player.id);
    expect(scoutEvent).toBeDefined();
    expect(scoutEvent?.actionId).toBe('SK40101');
  });
});
