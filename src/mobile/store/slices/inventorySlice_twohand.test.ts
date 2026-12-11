import { describe, it, expect } from 'vitest';
import { InventorySlice } from './inventorySlice';
import { MasterItem } from '../../../data/items';

describe('Slice 59 (Specifier): Two-Handed Weapon Auto-Unequip Offhand', () => {
  it('automatically unequips offhand shield when equipping a two-handed weapon', () => {
    const notify = () => {};
    const log = () => {};
    const slice = new InventorySlice(notify, log);

    const shieldDef: MasterItem = {
      id: 'shield_01',
      name: '鳶盾',
      itemType: 'ARMOR',
      tier: 1,
      priceSilver: 100,
      weight: 3,
      defaultSlot: '副手',
      occupiesSlots: ['副手'],
      description: '盾牌'
    };

    const greatswordDef: MasterItem = {
      id: 'greatsword_01',
      name: '雙手斬劍',
      itemType: 'WEAPON',
      weaponType: 'two_handed_sword',
      tier: 1,
      priceSilver: 200,
      weight: 6,
      defaultSlot: '主手',
      occupiesSlots: ['主手', '副手'],
      description: '雙手大劍'
    };

    slice.inventory = [
      { id: 'inv_shield', itemId: 'shield_01', quantity: 1, isEquipped: true, equippedSlot: '副手', item: shieldDef },
      { id: 'inv_sword', itemId: 'greatsword_01', quantity: 1, isEquipped: false, item: greatswordDef }
    ];

    const ok = slice.equipItemToSlot('inv_sword');
    expect(ok).toBe(true);

    const shield = slice.inventory.find(i => i.id === 'inv_shield');
    const sword = slice.inventory.find(i => i.id === 'inv_sword');

    expect(shield?.isEquipped).toBe(false);
    expect(shield?.equippedSlot).toBeUndefined();
    expect(sword?.isEquipped).toBe(true);
    expect(sword?.equippedSlot).toBe('主手');
  });
});
