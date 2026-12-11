import { describe, it, expect } from 'vitest';
import {
  aggregateAttackAffixes,
  extractDamageReductionRates,
  type CombatAffix
} from './affixRegistry';

describe('Slice 28: Static Affix Modifier Aggregator', () => {
  it('aggregates flat attack and additive percentage modifiers', () => {
    const affixes: CombatAffix[] = [
      { type: 'FLAT_ATTACK', value: 20 },
      { type: 'INC_PHYSICAL_DMG', value: 0.15 }
    ];
    const modified = aggregateAttackAffixes(100, affixes);
    expect(modified).toBe(138); // (100 + 20) * 1.15 = 138
  });

  it('extracts multiple damage reduction affixes for multiplicative stacking', () => {
    const affixes: CombatAffix[] = [
      { type: 'REDUCE_DMG', value: 0.10 },
      { type: 'FLAT_ARMOR', value: 50 },
      { type: 'REDUCE_DMG', value: 0.20 }
    ];
    const rates = extractDamageReductionRates(affixes);
    expect(rates).toEqual([0.10, 0.20]);
  });
});
