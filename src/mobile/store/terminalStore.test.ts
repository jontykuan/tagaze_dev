import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore, TerminalStore } from './terminalStore';
import { createGameStateSnapshot, createClientCommand } from '../../domain/protocol/types';
import { createCharacter } from '../../domain/character/character';

describe('Slice 06: Thin Client TerminalStore Protocol Integration', () => {
  beforeEach(() => {
    terminalStore.reset();
  });

  it('should apply incoming authoritative GameStateSnapshot cleanly to store state', () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    char.exp = 250;
    char.level = 3;

    const snapshot = createGameStateSnapshot(5, {
      character: char,
      inventory: [
        { id: 'inv_1', itemId: 'WP01001', quantity: 1, isEquipped: true } as any
      ],
      story: {
        currentActId: 'act_02',
        currentNodeIndex: 1,
        completedActs: ['act_00', 'act_01']
      },
      activeCommission: null,
      unreadMailCount: 3
    });

    terminalStore.applySnapshot(snapshot);

    expect(terminalStore.character.name).toBe('艾爾文');
    expect(terminalStore.character.level).toBe(3);
    expect(terminalStore.currentStoryActId).toBe('act_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(1);
    expect(terminalStore.completedActs).toEqual(['act_00', 'act_01']);
  });

  it('should dispatch command and update state via command handler pipeline', async () => {
    const cmd = createClientCommand('TEST_ACTION', { message: 'hello' });
    const result = await terminalStore.dispatchCommand(cmd);

    expect(result).toBeDefined();
  });

  it('should persist character slots to localStorage and restore upon reload', () => {
    // Mock window.localStorage
    const storageMap: Record<string, string> = {};
    const mockLocalStorage = {
      getItem: (key: string) => storageMap[key] || null,
      setItem: (key: string, val: string) => { storageMap[key] = val; },
      removeItem: (key: string) => { delete storageMap[key]; }
    };
    (globalThis as any).window = { localStorage: mockLocalStorage };

    terminalStore.createCharacterInSlot(0);
    terminalStore.character.name = '測試勇者';
    terminalStore.character.level = 5;
    terminalStore.refreshCharacterSlots();

    expect(storageMap['tagaze_saved_character_slots']).toBeDefined();

    // Simulate page reload by creating a fresh TerminalStore
    const reloadedStore = new TerminalStore();

    expect(reloadedStore.characterSlots[0]?.character?.name).toBe('測試勇者');
    expect(reloadedStore.characterSlots[0]?.character?.level).toBe(5);
  });

  it('should restore full snapshot (inventory, skills, story act, nodeIndex, completedActs) upon slot selection', () => {
    terminalStore.characterSlots[1] = {
      slotIndex: 1,
      character: {
        id: 'char_slot_1',
        name: '傳奇騎士',
        race: 'human',
        origin: 'noble',
        gender: 'male',
        level: 10,
        exp: 5000,
        silver: 99999,
        reputation: 150,
        attributes: { STR: 15, AGI: 10, VIT: 12, INT: 8, DEX: 10, LUK: 5, SPR: 8 },
        combatStats: {} as any
      } as any,
      inventory: [
        { id: 'inv_101', itemId: 'CS11001', quantity: 10, isEquipped: false },
        { id: 'inv_102', itemId: 'item_iron_sword', quantity: 1, isEquipped: true, equippedSlot: 'mainHand' as any }
      ],
      learnedSkills: ['SK10102', 'SK10101'],
      equippedSkills: [{ slot: 0, skillId: 'SK10101' }],
      currentRegion: '森之城寨祈魯雅',
      currentTownId: 3001,
      currentStoryActId: 'act_forest_03',
      currentStoryNodeIndex: 2,
      completedActs: ['act_00', 'act_01', 'act_02', 'act_forest_01', 'act_forest_02']
    };

    terminalStore.selectCharacterSlot(1);

    expect(terminalStore.character.name).toBe('傳奇騎士');
    expect(terminalStore.character.level).toBe(10);
    expect(terminalStore.inventory).toHaveLength(2);
    expect(terminalStore.equippedItems).toHaveLength(1);
    expect(terminalStore.equippedItems[0].itemId).toBe('item_iron_sword');
    expect(terminalStore.learnedSkills).toContain('SK10101');
    expect(terminalStore.equippedSkills[0].skillId).toBe('SK10101');
    expect(terminalStore.currentStoryActId).toBe('act_forest_03');
    expect(terminalStore.currentStoryNodeIndex).toBe(2);
    expect(terminalStore.completedActs).toContain('act_forest_02');
    expect(terminalStore.currentRegion).toBe('森之城寨祈魯雅');
  });
});
