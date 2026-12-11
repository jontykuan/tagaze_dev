import { describe, it, expect } from 'vitest';
import { calculateBowAttack } from './bowArrowPipeline';
import { MasterItem } from '../../data/items';

describe('Slice 49 (Specifier): Bow and Arrow Pipeline Calculator', () => {
  const bow: MasterItem = {
    id: 'test_bow',
    name: '獵弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 1,
    priceSilver: 400,
    weight: 3,
    baseAtk: 45,
    advancedModifiers: { hitBonus: 10 },
    description: '輕便的長弓'
  };

  it('computes combined attack and hit bonus in RANGED_SHOT mode with offhand arrow', () => {
    const ironArrow: MasterItem = {
      id: 'CS31002',
      name: '鐵箭矢',
      itemType: 'CONSUMABLE',
      tier: 1,
      priceSilver: 50,
      weight: 1,
      defaultSlot: '副手',
      occupiesSlots: ['副手'],
      baseAtk: 12,
      advancedModifiers: { hitBonus: 5 },
      specialEffects: ['ARROW_AMMO'],
      description: '鋒利的鐵箭'
    };

    const res = calculateBowAttack(bow, ironArrow);
    expect(res.isValid).toBe(true);
    expect(res.mode).toBe('RANGED_SHOT');
    expect(res.combinedAtk).toBe(57);
    expect(res.combinedHitBonus).toBe(15);
  });

  it('degrades to MELEE_BASH when offhand arrow is null', () => {
    // bow baseAtk 45 -> Math.floor(45/2) = 22; STR 10 -> Math.floor(10/2) = 5 -> total 27
    const res = calculateBowAttack(bow, null, 10);
    expect(res.isValid).toBe(true);
    expect(res.mode).toBe('MELEE_BASH');
    expect(res.combinedAtk).toBe(27);
    expect(res.combinedHitBonus).toBe(0);
    expect(res.reason).toBe('OFFHAND_NO_ARROW_MELEE_BASH');
  });

  it('degrades to MELEE_BASH when offhand item is a shield instead of arrows', () => {
    const shield: MasterItem = {
      id: 'item_wooden_shield',
      name: '木盾',
      itemType: 'ARMOR',
      tier: 1,
      priceSilver: 100,
      weight: 3,
      defaultSlot: '副手',
      occupiesSlots: ['副手'],
      baseDef: 10,
      description: '簡易木盾'
    };

    const res = calculateBowAttack(bow, shield, 14);
    expect(res.isValid).toBe(true);
    expect(res.mode).toBe('MELEE_BASH');
    expect(res.combinedAtk).toBe(29); // 22 + 7
    expect(res.combinedHitBonus).toBe(0);
  });
});
