import { describe, it, expect } from 'vitest';
import { resolveExecutableOrFallbackSkill } from './microStepFallbackResolver';
import { MasterSkill } from '../../data/skills';

describe('Micro-Step Cost and Fallback Action Resolver (Ticket 05)', () => {
  const expensiveSkill: MasterSkill = {
    id: 'sk_expensive', name: '大招', category: 'attack', trainer: 'test', priceSilver: 0, description: '',
    costs: { baseAgCost: 50, mpCost: 30 }
  };
  const affordableSkill: MasterSkill = {
    id: 'sk_cheap', name: '快打', category: 'attack', trainer: 'test', priceSilver: 0, description: '',
    costs: { baseAgCost: 15, mpCost: 0 }
  };

  it('selects the first executable candidate matching AG and MP', () => {
    const result = resolveExecutableOrFallbackSkill([expensiveSkill, affordableSkill], 20, 10, 'counter');
    expect(result).not.toBeNull();
    expect(result!.id).toBe('sk_cheap');
    expect(result!.isFallback).toBe(false);
  });

  it('returns deterministic fallback when no candidate can be afforded', () => {
    const result = resolveExecutableOrFallbackSkill([expensiveSkill], 10, 0, 'counter');
    expect(result).not.toBeNull();
    expect(result!.id).toBe('sk_fallback_counter');
    expect(result!.isFallback).toBe(true);
    expect(result!.agCost).toBeLessThanOrEqual(10);
  });

  it('returns null (idle skip) when allowFallback is false and conditions or AG cannot be satisfied (Ticket 07)', () => {
    const conditionedSkill: any = {
      id: 'sk_cond', name: '條件技', category: 'attack', trainer: 'test', priceSilver: 0, description: '',
      costs: { baseAgCost: 15, mpCost: 0 },
      threshold: { type: 'HP_BELOW_25' }
    };
    const result = resolveExecutableOrFallbackSkill([conditionedSkill], 20, 10, 'counter', {
      allowFallback: false,
      thresholdContext: { hpPct: 80 }
    });
    expect(result).toBeNull();
  });
});
