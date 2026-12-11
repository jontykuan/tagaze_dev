import { describe, it, expect, beforeEach } from 'vitest';
import { handleEquipItem, handleUnequipItem } from './equipHandler';
import { createClientCommand } from '../../../domain/protocol/types';
import { db, resetDatabase } from '../../db/inMemoryDb';
import { createCharacter } from '../../../domain/character/character';

describe('Slice 03: Server Equip Handler without Commission Lock Specification', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('should equip item on town character even when participating in commission', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner');
    db.characters.set(char.id, char as any);
    db.inventory.set(char.id, [
      { id: 'inv_dagger_1', itemId: 'WP01001', quantity: 1, isEquipped: false } as any
    ]);

    const state = {
      character: char,
      inventory: db.inventory.get(char.id)!,
      story: { currentActId: 'act_10000_00', currentNodeIndex: 0, completedActs: [] },
      activeCommission: { id: 'comm_session_01', status: 'in_progress' }, // Character is on commission
      unreadMailCount: 0
    };

    const cmd = createClientCommand('EQUIP_ITEM', {
      characterId: char.id,
      itemId: 'WP01001',
      targetSlot: 'right_hand'
    });

    const nextState = await handleEquipItem(cmd, state);
    expect(nextState.character.equipment.right_hand?.itemId).toBe('WP01001');
    expect(nextState.inventory[0].isEquipped).toBe(true);
    expect(nextState.character.combatStats!.meleeAtk.max).toBeGreaterThan(0);
  });

  it('should unequip item cleanly back to unequipped status in inventory', async () => {
    const char = createCharacter('艾爾文', 'human', 'commoner') as any;
    char.equipment = {
      right_hand: {
        slot: 'right_hand',
        itemId: 'WP01001',
        instanceId: 'inv_dagger_1',
        enhancementLevel: 0
      }
    };
    db.characters.set(char.id, char);
    db.inventory.set(char.id, [
      { id: 'inv_dagger_1', itemId: 'WP01001', quantity: 1, isEquipped: true } as any
    ]);

    const state = {
      character: char,
      inventory: db.inventory.get(char.id)!,
      story: { currentActId: 'act_10000_00', currentNodeIndex: 0, completedActs: [] },
      activeCommission: null,
      unreadMailCount: 0
    };

    const cmd = createClientCommand('UNEQUIP_ITEM', {
      characterId: char.id,
      slot: 'right_hand'
    });

    const nextState = await handleUnequipItem(cmd, state);
    expect(nextState.character.equipment.right_hand).toBeNull();
    expect(nextState.inventory[0].isEquipped).toBe(false);
  });
});
