import { describe, it, expect } from 'vitest';
import { createDefaultNounRegistry } from '../../data/nounDataAggregator';
import { compileNounTemplate, compileNounTree } from './nounCompiler';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';

describe('Noun Reference Static Integrity Audit', () => {
  const registry = createDefaultNounRegistry();

  it('resolves core entity references across all major categories without unresolved tags', () => {
    const testCases = [
      '向{{npc:NP05001}}回報傷勢',
      '在{{town:TW01001}}的{{district:upper}}尋訪{{facility:FC00108}}',
      '攜帶{{item:MT21004}}並施展{{skill:SK10101}}',
      '作為隊伍的{{role:vanguard}}勇往直前'
    ];

    for (const text of testCases) {
      const result = compileNounTemplate(text, registry, 'zh-TW');
      expect(result.unresolvableTags).toEqual([]);
      expect(result.text).not.toContain('{{');
    }
  });

  it('scans seeded story acts tree for noun tags and verifies zero unresolvable tags', () => {
    const result = compileNounTree(SEEDED_QUEST_ACTS, registry, 'zh-TW');
    expect(result.unresolvableTags).toEqual([]);
  });
});
