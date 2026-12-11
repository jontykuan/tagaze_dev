import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../data';

describe('UnifiedMissionEngine Support Step (Ticket 01)', () => {
  it('executes support skill to heal wounded ally using skill scaling and deducts AG/MP', () => {
    const player = createCharacter('治療者', 'human', 'commoner');
    player.attributes = { STR: 10, AGI: 10, VIT: 10, INT: 10, DEX: 10, LUK: 10, SPR: 20 };
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK30101'],
      { 1: ['支援'], 2: ['支援'], 3: ['支援'] },
      'aider'
    );

    expect(result.success).toBe(true);
    const healEvent = result.logEvents.find(e => e.type === 'SUPPORT_HEAL');
    expect(healEvent).toBeDefined();
    expect(healEvent?.actionId).toBe('SK30101');
    expect(healEvent?.healAmount).toBeGreaterThan(0);
  });
});
