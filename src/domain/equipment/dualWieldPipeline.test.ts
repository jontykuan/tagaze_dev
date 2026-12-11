import { describe, it, expect } from 'vitest';
import { calculateOffhandBaseValue } from './dualWieldPipeline';

describe('Slice 55 (Specifier): Dual-Wield BaseValue Penalty Evaluator', () => {
  it('returns baseline 30% when DEX and STR are 0', () => {
    const val = calculateOffhandBaseValue(100, 0, 0, false);
    expect(val).toBe(30);
  });

  it('smoothly scales towards 75% cap with high DEX and STR', () => {
    const val = calculateOffhandBaseValue(100, 80, 40, false);
    expect(val).toBe(75);
  });

  it('scales towards 95% cap when isMaster is true', () => {
    const val = calculateOffhandBaseValue(100, 80, 40, true);
    expect(val).toBe(95);
  });
});
