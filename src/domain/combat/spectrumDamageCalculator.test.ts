import { describe, it, expect } from 'vitest';
import { calculateSlashAndBluntDamage, calculatePierceAndMagicDamage } from './spectrumDamageCalculator';
import { MasterItem } from '../../data/items';

describe('Slice 56 (Specifier): Spectrum Damage Calculator (Slash & Blunt)', () => {
  const attackerStats = { STR: 20, DEX: 10, LUK: 10 };
  const targetDefense = { def: 100, vit: 10 };

  it('calculates slash damage with balanced stats and standard DEF mitigation', () => {
    // StatAtkS = 20 + 2 + 2 = 24. baseValue 100, S: 100 -> Raw = 124.
    // DEF 100 -> 124 * (4000 / 4100) - 5 = 124 * 0.9756 - 5 = 120.97 - 5 = 115
    const dmg = calculateSlashAndBluntDamage(100, { S: 100, B: 0 }, attackerStats, targetDefense, 1.0);
    expect(dmg.slashDamage).toBeGreaterThan(110);
    expect(dmg.bluntDamage).toBe(0);
  });

  it('calculates blunt damage with 25% DEF crushing penetration', () => {
    // StatAtkB = 20 * 1.25 + 2 = 27. baseValue 100, B: 100 -> Raw = 127.
    // EffDEF = 75 -> 127 * (4000 / 4075) - 2 = 127 * 0.9815 - 2 = 124.6 - 2 = 122
    const dmg = calculateSlashAndBluntDamage(100, { S: 0, B: 100 }, attackerStats, targetDefense, 1.0);
    expect(dmg.bluntDamage).toBeGreaterThan(118);
    expect(dmg.slashDamage).toBe(0);
  });

  it('calculates pierce and magic damage and aggregates total with external multipliers', () => {
    const stats = { DEX: 20, AGI: 10, INT: 25, SPR: 15, LUK: 10 };
    const target = { def: 100, mdef: 50, spr: 10 };
    const spectrum = { P: 50, M: 50 };

    const res = calculatePierceAndMagicDamage(100, spectrum, stats, target, 1.0, 1.1, 5);
    expect(res.pierceDamage).toBeGreaterThan(0);
    expect(res.magicDamage).toBeGreaterThan(0);
    expect(res.totalDamage).toBeGreaterThan(res.pierceDamage + res.magicDamage);
  });
});
