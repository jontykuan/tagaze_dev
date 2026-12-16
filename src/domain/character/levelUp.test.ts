import { describe, expect, it } from 'vitest';
import { applyExpAndAutoLevel } from './levelUp';

describe('applyExpAndAutoLevel', () => {
  it('levels up once when exp exactly reaches level * 200', () => {
    expect(applyExpAndAutoLevel(1, 0, 200)).toEqual({
      level: 2,
      exp: 0,
      levelsGained: 1,
    });
  });

  it('handles multi-level gains and carries remaining exp', () => {
    expect(applyExpAndAutoLevel(1, 0, 2580)).toEqual({
      level: 5,
      exp: 580,
      levelsGained: 4,
    });
  });

  it('accumulates exp without leveling when below threshold', () => {
    expect(applyExpAndAutoLevel(2, 150, 100)).toEqual({
      level: 2,
      exp: 250,
      levelsGained: 0,
    });
  });
});
