import { describe, it, expect, beforeEach } from 'vitest';
import { handleAllocateStat } from './statHandler';
import { createClientCommand } from '../../../domain/protocol/types';
import { db, resetDatabase } from '../../db/inMemoryDb';
import { createCharacter } from '../../../domain/character/character';

describe('Slice 05: Server Stat Allocation Handler Specification', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('should upgrade character attribute using exp and increase level', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    char.exp = 500;
    db.characters.set(char.id, char as any);

    const state = {
      character: char,
      inventory: [],
      story: { currentActId: 'act_10000_00', currentNodeIndex: 0, completedActs: [] },
      activeCommission: null,
      unreadMailCount: 0
    };

    const initialStr = char.attributes.STR;
    const cmd = createClientCommand('ALLOCATE_STAT', {
      characterId: char.id,
      statKey: 'STR' as any as any
    });

    const nextState = await handleAllocateStat(cmd, state);
    expect(nextState.character.attributes.STR).toBe(initialStr + 1);
    expect(nextState.character.level).toBe(2);
    expect(nextState.character.exp).toBeLessThan(500);
    expect(nextState.character.combatStats!.meleeAtk.max).toBeGreaterThan(0);
  });

  it('should throw error when exp is insufficient', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    char.exp = 10; // Insufficient
    db.characters.set(char.id, char as any);

    const state = {
      character: char,
      inventory: [],
      story: { currentActId: 'act_10000_00', currentNodeIndex: 0, completedActs: [] },
      activeCommission: null,
      unreadMailCount: 0
    };

    const cmd = createClientCommand('ALLOCATE_STAT', {
      characterId: char.id,
      statKey: 'STR' as any
    });

    await expect(handleAllocateStat(cmd, state)).rejects.toThrow(/Insufficient EXP/);
  });
});
