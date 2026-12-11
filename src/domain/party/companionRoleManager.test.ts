import { describe, it, expect } from 'vitest';
import { reassignCompanionPosition } from './companionRoleManager';

describe('Companion Tactical Role Reassignment in Lobby', () => {
  const companionSlot = {
    characterId: 'CH000000000000000101',
    name: '波波米勒',
    position: 'vanguard',
    status: 'accepted',
    isCompanion: true,
    stats: { str: 10, dex: 16, int: 8, vit: 18, spr: 8, luk: 15 },
    equippedSkills: ['SK10101']
  };

  it('updates companion position in party slot', () => {
    const updated = reassignCompanionPosition(companionSlot, 'guerrilla');
    expect(updated.position).toBe('guerrilla');
    expect(updated.characterId).toBe('CH000000000000000101');
    expect(updated.stats).toEqual(companionSlot.stats);
    expect(updated.equippedSkills).toEqual(companionSlot.equippedSkills);
  });

  it('ensures original companion slot is not mutated', () => {
    reassignCompanionPosition(companionSlot, 'aider');
    expect(companionSlot.position).toBe('vanguard');
  });
});
