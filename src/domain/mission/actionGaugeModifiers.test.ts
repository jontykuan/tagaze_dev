import { describe, it, expect } from 'vitest';
import { calculateModifiedAgCost } from './actionGaugeModifiers';

describe('Ticket 05: Action Gauge Freeze and Confusion Modifiers', () => {
  it('returns unmodified base cost when no modifiers active', () => {
    expect(calculateModifiedAgCost(20, {})).toBe(20);
  });

  it('increases cost by 3% + 3% * castIndex when freeze is active', () => {
    // 1st cast (castIndex 0): +3% -> 100 * 1.03 = 103
    expect(calculateModifiedAgCost(100, { freezeActive: true, castIndexInTick: 0 })).toBe(103);
    // 2nd cast (castIndex 1): +6% -> 100 * 1.06 = 106
    expect(calculateModifiedAgCost(100, { freezeActive: true, castIndexInTick: 1 })).toBe(106);
  });

  it('fluctuates cost based on confusion stacks and roll', () => {
    // 2 stacks confusion: ±(2 * 5%) = ±10%.
    // Roll +1 -> +10% -> 100 * 1.10 = 110
    expect(calculateModifiedAgCost(100, { confusionStacks: 2, confusionRoll: 1 })).toBe(110);
    // Roll -1 -> -10% -> 100 * 0.90 = 90
    expect(calculateModifiedAgCost(100, { confusionStacks: 2, confusionRoll: -1 })).toBe(90);
  });
});
