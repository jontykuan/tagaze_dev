import { describe, it, expect } from 'vitest';
import { getAvailablePouchSlots, hasEquippedArrows, PouchCharacterInput } from './tacticalPouchManager';
import { MasterItem } from '../../data/items';

describe('Slice 48 (Specifier): Tactical Pouch & Arrow Manager', () => {
  it('defaults to exactly 2 pouch slots for base character with no gear', () => {
    const char: PouchCharacterInput = { equippedItems: [] };
    expect(getAvailablePouchSlots(char)).toBe(2);
  });

  it('expands pouch slots when equipped with pouch expanding items', () => {
    const hunterBelt: MasterItem = {
      id: 'gear_hunter_pouch',
      name: '獵人腰包',
      itemType: 'ARMOR',
      tier: 1,
      priceSilver: 200,
      weight: 1,
      specialEffects: ['EXTRA_POUCH_SLOT_1'],
      description: '多一格隨身槽'
    };
    const char: PouchCharacterInput = { equippedItems: [hunterBelt] };
    expect(getAvailablePouchSlots(char)).toBe(3);
  });

  it('detects equipped arrows in pouch slots', () => {
    const arrowItem: MasterItem = {
      id: 'CS31002',
      name: '鐵箭矢',
      itemType: 'CONSUMABLE',
      tier: 1,
      priceSilver: 50,
      weight: 1,
      specialEffects: ['ARROW_AMMO'],
      description: '標準箭矢'
    };
    expect(hasEquippedArrows([arrowItem])).toBe(true);
    expect(hasEquippedArrows([])).toBe(false);
  });
});
