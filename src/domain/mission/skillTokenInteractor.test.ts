import { describe, it, expect } from 'vitest';
import {
  validateTokenCosts,
  mergeBonusContributions
} from './skillTokenInteractor';
import type { CanonicalContributions } from './contributionEvaluator';

describe('Ticket 06: Skill Token Consumption & Bonus Output Validator', () => {
  const currentPool: CanonicalContributions = {
    might: 3,
    endur: 2,
    mercy: 1,
    aware: 4,
    labor: 0,
    foison: 5
  };

  it('validates and deducts token costs when pool has sufficient marks', () => {
    const costs: Partial<CanonicalContributions> = { might: 2, aware: 1 };
    const result = validateTokenCosts(currentPool, costs);
    expect(result.canPay).toBe(true);
    expect(result.remainingPool.might).toBe(1);
    expect(result.remainingPool.aware).toBe(3);
  });

  it('rejects when pool lacks required marks', () => {
    const costs: Partial<CanonicalContributions> = { labor: 1 };
    const result = validateTokenCosts(currentPool, costs);
    expect(result.canPay).toBe(false);
    expect(result.remainingPool).toEqual(currentPool);
  });

  it('merges bonus contributions on top of base output', () => {
    const base: CanonicalContributions = {
      might: 1, endur: 0, mercy: 0, aware: 0, labor: 0, foison: 1
    };
    const bonus: Partial<CanonicalContributions> = {
      foison: 1, aware: 1
    };
    const merged = mergeBonusContributions(base, bonus);
    expect(merged.foison).toBe(2);
    expect(merged.aware).toBe(1);
    expect(merged.might).toBe(1);
  });
});
