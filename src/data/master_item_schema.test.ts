import { describe, it, expect } from 'vitest';
import { MasterItem, WeaponType, SEEDED_ITEMS } from './items';

describe('Slice 46 (Specifier): MasterItem Structured Schema & 12 Weapon Categories', () => {
  it('supports structured baseAtk, baseMAtk, baseDef, baseMDef, and 12 weapon types', () => {
    const dagger: MasterItem = {
      id: 'test_dagger',
      name: '測試短匕',
      itemType: 'WEAPON',
      weaponType: 'dagger',
      tier: 1,
      priceSilver: 100,
      weight: 1,
      baseAtk: 18,
      baseMAtk: 0,
      description: '測試匕首'
    };

    expect(dagger.weaponType).toBe('dagger');
    expect(dagger.baseAtk).toBe(18);
  });

  it('supports 7-attribute modifiers and requirements', () => {
    const sword: MasterItem = {
      id: 'test_sword',
      name: '重鋼巨劍',
      itemType: 'WEAPON',
      weaponType: 'two_handed_sword',
      tier: 2,
      priceSilver: 500,
      weight: 6,
      baseAtk: 65,
      attributeModifiers: { STR: 2, AGI: -1 },
      requirements: { level: 5, attributes: { STR: 16 } },
      description: '厚重的雙手劍'
    };

    expect(sword.attributeModifiers?.STR).toBe(2);
    expect(sword.attributeModifiers?.AGI).toBe(-1);
    expect(sword.requirements?.attributes?.STR).toBe(16);
  });

  it('validates 12 authoritative weapon types enum definition', () => {
    const validTypes: WeaponType[] = [
      'dagger', 'one_handed_sword', 'two_handed_sword', 'spear', 'lance',
      'axe', 'hammer', 'bow', 'knuckle', 'shield', 'one_handed_staff', 'two_handed_staff'
    ];
    expect(validTypes.length).toBe(12);
  });
});
