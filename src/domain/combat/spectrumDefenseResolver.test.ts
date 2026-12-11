import { describe, it, expect } from 'vitest';
import { resolveDefenseFromSpectrum } from './spectrumDefenseResolver';
import { MasterItem } from '../../data/items';

describe('Slice 54 (Specifier): Defense Spectrum Resolver', () => {
  it('resolves DEF and MDEF from baseValue and defenseSpectrum', () => {
    const shield: MasterItem = {
      id: 'test_shield',
      name: '騎士鳶盾',
      itemType: 'ARMOR',
      tier: 2,
      priceSilver: 300,
      weight: 4,
      baseValue: 100,
      defenseSpectrum: { D: 80, MD: 20 },
      description: '測試盾牌'
    };

    const res = resolveDefenseFromSpectrum(shield);
    expect(res.def).toBe(80);
    expect(res.mdef).toBe(20);
  });

  it('falls back to legacy baseDef and baseMDef when spectrum is undefined', () => {
    const armor: MasterItem = {
      id: 'legacy_armor',
      name: '舊式輕甲',
      itemType: 'ARMOR',
      tier: 1,
      priceSilver: 100,
      weight: 3,
      baseDef: 15,
      baseMDef: 5,
      description: '舊版防具'
    };

    const res = resolveDefenseFromSpectrum(armor);
    expect(res.def).toBe(15);
    expect(res.mdef).toBe(5);
  });
});
