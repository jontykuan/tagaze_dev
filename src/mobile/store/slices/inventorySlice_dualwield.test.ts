import { describe, it, expect } from 'vitest';
import { InventorySlice } from './inventorySlice';
import { MasterItem } from '../../../data/items';

describe('Slice 60 (Specifier): Auto-Unequip Offhand Weapon on Dual-Wield Loss', () => {
  it('automatically unequips offhand weapon when hasDualWieldSkill is false', () => {
    const notify = () => {};
    const log = () => {};
    const slice = new InventorySlice(notify, log);

    const daggerDef: MasterItem = {
      id: 'dagger_01',
      name: '短劍',
      itemType: 'WEAPON',
      weaponType: 'dagger',
      tier: 1,
      priceSilver: 100,
      weight: 2,
      defaultSlot: '主手',
      description: '副手短劍'
    };

    slice.inventory = [
      { id: 'inv_sub_dagger', itemId: 'dagger_01', quantity: 1, isEquipped: true, equippedSlot: '副手', item: daggerDef }
    ];

    const unequippedCount = slice.validateDualWieldIntegrity(false);
    expect(unequippedCount).toBe(1);

    const item = slice.inventory.find(i => i.id === 'inv_sub_dagger');
    expect(item?.isEquipped).toBe(false);
    expect(item?.equippedSlot).toBeUndefined();
  });
});
