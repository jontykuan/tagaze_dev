import { describe, it, expect } from 'vitest';
import { evaluateQuinbyCloakClue } from './quinbyCloakClue';

describe('Slice 09: Quinby Cloak Clue Evaluator', () => {
  it('Scenario: Green cloak clue is correct', () => {
    const res = evaluateQuinbyCloakClue('green');
    expect(res.isCorrect).toBe(true);
    expect(res.rewardMultiplier).toBe(1.0);
  });

  it('Scenario: Purple or gray cloak clue is incorrect', () => {
    const resPurple = evaluateQuinbyCloakClue('purple');
    expect(resPurple.isCorrect).toBe(false);
    expect(resPurple.rewardMultiplier).toBe(0.7);

    const resGray = evaluateQuinbyCloakClue('gray');
    expect(resGray.isCorrect).toBe(false);
    expect(resGray.rewardMultiplier).toBe(0.7);
  });
});
