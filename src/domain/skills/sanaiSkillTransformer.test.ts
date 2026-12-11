import { describe, it, expect } from 'vitest';
import { applySuperRichTokenRemoval } from './sanaiSkillTransformer';

describe('Slice 11: Sanai Super Rich Skill Transformer', () => {
  it('Scenario: Removes up to 2 hostile tokens and 2 environment tokens', () => {
    const monsters = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const environments = [{ id: 10 }, { id: 20 }, { id: 30 }];

    const result = applySuperRichTokenRemoval(monsters, environments);
    expect(result.remainingMonsters.length).toBe(1);
    expect(result.remainingEnvironments.length).toBe(1);
    expect(result.removedMonstersCount).toBe(2);
    expect(result.removedEnvsCount).toBe(2);
  });
});
