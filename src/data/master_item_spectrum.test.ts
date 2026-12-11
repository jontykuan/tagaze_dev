import { describe, it, expect } from 'vitest';
import { MasterItem } from './items';

describe('Slice 53 (Specifier): MasterItem Universal BaseValue & Spectrum Types', () => {
  it('instantiates weapon item with baseValue and damageSpectrum', () => {
    const item: MasterItem = {
      id: 'test_blade_01',
      name: '測試刃',
      itemType: 'WEAPON',
      tier: 1,
      priceSilver: 100,
      weight: 2,
      baseValue: 120,
      damageSpectrum: { S: 70, B: 10, P: 20, M: 0 },
      actionGaugeModifier: -0.1,
      description: '測試用刃器'
    };

    expect(item.baseValue).toBe(120);
    expect(item.damageSpectrum?.S).toBe(70);
    expect(item.damageSpectrum?.B).toBe(10);
    expect(item.damageSpectrum?.P).toBe(20);
    expect(item.damageSpectrum?.M).toBe(0);
    expect(item.actionGaugeModifier).toBe(-0.1);
  });

  it('instantiates armor item with defenseSpectrum', () => {
    const shield: MasterItem = {
      id: 'test_shield_01',
      name: '測試盾',
      itemType: 'ARMOR',
      tier: 1,
      priceSilver: 150,
      weight: 4,
      baseValue: 90,
      defenseSpectrum: { D: 80, MD: 20 },
      description: '測試用盾牌'
    };

    expect(shield.baseValue).toBe(90);
    expect(shield.defenseSpectrum?.D).toBe(80);
    expect(shield.defenseSpectrum?.MD).toBe(20);
  });
});
