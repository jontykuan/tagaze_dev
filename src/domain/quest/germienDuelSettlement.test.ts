import { describe, it, expect } from 'vitest';
import { evaluateGermienDuelResult } from './germienDuelSettlement';

describe('Slice 10: Germien Duel Settlement Evaluator', () => {
  it('Scenario: Player victory grants full silver and exp', () => {
    const res = evaluateGermienDuelResult(true, 1000, 500);
    expect(res.silverReward).toBe(1000);
    expect(res.expReward).toBe(500);
    expect(res.nextActId).toBe('act_10101_13a');
  });

  it('Scenario: Player defeat grants half silver and exp without blocking progression', () => {
    const res = evaluateGermienDuelResult(false, 1000, 500);
    expect(res.silverReward).toBe(500);
    expect(res.expReward).toBe(250);
    expect(res.nextActId).toBe('act_10101_13a');
  });
});
