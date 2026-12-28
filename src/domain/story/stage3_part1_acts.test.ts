import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { validateStoryOrderAndChoice } from '../event/storyPrerequisiteGuard';
import { executeStoryChoice } from './storyChoiceExecutor';
import { buildStoryImpactSummary } from './storyImpact';
import { canViewSeededPost } from '../../data/forumSeedPosts';

describe('Stage 3 Part 1 (3-1: Acts 3-1 to 3-4 — Oasis, Forest, Beast-kin)', () => {
  const actIds = ['act_30000_01', 'act_30000_02', 'act_30000_03', 'act_30000_04'];

  it('defines all 4 acts and QL30000 quest line', () => {
    for (const id of actIds) {
      expect(SEEDED_QUEST_ACTS.some((a) => a.id === id)).toBe(true);
    }
    const ql = SEEDED_QUEST_LINES.find((q) => q.id === 'QL30000');
    expect(ql?.actIds).toEqual(actIds);
  });

  it('gates act_30000_01 behind act_20000_05 and enforces sequential progression', () => {
    const a1 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_01')!;
    const a2 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_02')!;
    expect(validateStoryOrderAndChoice(a1, SEEDED_QUEST_ACTS, ['act_20000_04']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a1, SEEDED_QUEST_ACTS, ['act_20000_05']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(a2, SEEDED_QUEST_ACTS, ['act_20000_05']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a2, SEEDED_QUEST_ACTS, ['act_20000_05', 'act_30000_01']).allowed).toBe(true);
  });

  it('persists choices, grants finale reward once, and gates post_story_discuss_ch3_p1 without spoilers', () => {
    const char: any = { id: 'char_s3', silver: 0, exp: 0, reputation: 0, flags: {} };
    const ctx = { currentActId: 'act_30000_01', completedActs: ['act_20000_05'], currentNodeIndex: 0 };

    expect(executeStoryChoice('ch3_m1_keep_tam_witness', char, ctx).applied).toBe(true);
    expect(char.flags.ch3_m1_tam_fate).toBe('kept_witness');

    expect(executeStoryChoice('ch3_m4_support_una', char, ctx).applied).toBe(true);
    expect(char.silver).toBe(4000);
    expect(char.exp).toBe(1800);
    expect(char.reputation).toBe(25);

    // Repeat finale choice does not double-reward
    executeStoryChoice('ch3_m4_support_rex', char, ctx);
    expect(char.silver).toBe(4000);

    expect(canViewSeededPost('post_story_discuss_ch3_p1', ['act_30000_03'])).toBe(false);
    expect(canViewSeededPost('post_story_discuss_ch3_p1', ['act_30000_04'])).toBe(true);

    const impact = buildStoryImpactSummary({
      completedActs: ['act_20000_05', ...actIds],
      chosenChoices: { act_30000_01: 'ch3_m1_keep_tam_witness', act_30000_04: 'ch3_m4_support_una' }
    });
    expect(impact.openThreads.some((t) => t.id === 'thread_ch3_regional_currents')).toBe(true);
    expect(impact.forumContribution.unlockedDiscussionPostIds).toContain('post_story_discuss_ch3_p1');
  });
});
