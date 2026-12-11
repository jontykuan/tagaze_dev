import { describe, it, expect } from 'vitest';
import {
  evaluateContractTier,
  type CanonicalContributions,
  type ContractTierRequirement
} from './contributionEvaluator';

describe('Slice 37: Contribution Strict Tier Evaluator', () => {
  it('qualifies for S tier when all S thresholds are met', () => {
    const tiers: Record<string, Partial<CanonicalContributions>> = {
      S: { might: 10, aware: 5 },
      A: { might: 6 },
      B: { might: 3 }
    };
    const teamContrib: CanonicalContributions = {
      might: 12, endur: 0, mercy: 0, aware: 6, labor: 0, foison: 0
    };
    expect(evaluateContractTier(teamContrib, tiers)).toBe('S');
  });

  it('demotes to lower tier when one threshold fails', () => {
    const tiers: Record<string, Partial<CanonicalContributions>> = {
      S: { might: 10, aware: 5 },
      A: { might: 6, aware: 2 },
      C: { might: 2 }
    };
    const teamContrib: CanonicalContributions = {
      might: 12, endur: 0, mercy: 0, aware: 4, labor: 0, foison: 0
    };
    expect(evaluateContractTier(teamContrib, tiers)).toBe('A');
  });

  it('returns FAIL when minimum tier is not met', () => {
    const tiers: Record<string, Partial<CanonicalContributions>> = {
      C: { might: 10 }
    };
    const teamContrib: CanonicalContributions = {
      might: 2, endur: 0, mercy: 0, aware: 0, labor: 0, foison: 0
    };
    expect(evaluateContractTier(teamContrib, tiers)).toBe('FAIL');
  });
});
