import { describe, it, expect } from 'vitest';
import { evaluateTeynaHerbReward } from './teynaHerbReward';

describe('Slice 08: Teyna Herb Repeatable Reward Evaluator', () => {
  it('Scenario: First handin yields high reward and pie', () => {
    const res = evaluateTeynaHerbReward(0);
    expect(res.silver).toBe(1200);
    expect(res.exp).toBe(300);
    expect(res.rep).toBe(3);
    expect(res.itemId).toBe('CS21001');
  });

  it('Scenario: Subsequent handin yields reduced reward', () => {
    const res = evaluateTeynaHerbReward(1);
    expect(res.silver).toBe(300);
    expect(res.exp).toBe(80);
    expect(res.rep).toBe(1);
    expect(res.itemId).toBe('CS11001');
  });
});
