import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { validateStoryOrderAndChoice } from '../event/storyPrerequisiteGuard';
import { executeStoryChoice } from './storyChoiceExecutor';
import { buildStoryImpactSummary } from './storyImpact';
import { canViewSeededPost } from '../../data/forumSeedPosts';

describe('Chapter 2 (2-1 act_20000 definitions & 2-2 Acts 2-1 to 2-5)', () => {
  const ch2Ids = ['act_20000_01', 'act_20000_02', 'act_20000_03', 'act_20000_04', 'act_20000_05'];

  it('defines all 5 Chapter 2 acts and QL20000 quest line', () => {
    for (const id of ch2Ids) {
      expect(SEEDED_QUEST_ACTS.some((a) => a.id === id)).toBe(true);
    }
    const ql = SEEDED_QUEST_LINES.find((q) => q.id === 'QL20000');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(ch2Ids);
  });

  it('gates act_20000_01 behind Chapter 1 faction choice (either 03a or 03b) and enforces sequential order', () => {
    const act1 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_20000_01')!;
    const act2 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_20000_02')!;

    expect(validateStoryOrderAndChoice(act1, SEEDED_QUEST_ACTS, ['act_10030_02']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(act1, SEEDED_QUEST_ACTS, ['act_10030_03a']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(act1, SEEDED_QUEST_ACTS, ['act_10030_03b']).allowed).toBe(true);

    expect(validateStoryOrderAndChoice(act2, SEEDED_QUEST_ACTS, ['act_10030_03a']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(act2, SEEDED_QUEST_ACTS, ['act_10030_03a', 'act_20000_01']).allowed).toBe(true);
  });

  it('executes Chapter 2 choices, awards finale rewards once, and unlocks ch2 discussion post & storyImpact thread', () => {
    const char: any = { id: 'char_ch2', silver: 0, exp: 0, reputation: 0, flags: {} };
    const ctx = { currentActId: 'act_20000_01', completedActs: ['act_10030_03a'], currentNodeIndex: 0 };

    const r1 = executeStoryChoice('ch2_m1_keep_sample', char, ctx);
    expect(r1.applied).toBe(true);
    expect(char.flags.ch2_m1_cargo).toBe('keep_sample');

    const r5 = executeStoryChoice('ch2_m5_give_princess', char, ctx);
    expect(r5.applied).toBe(true);
    expect(char.silver).toBe(3000);
    expect(char.exp).toBe(1200);
    expect(char.reputation).toBe(20);

    // Repeating finale choice does not double-award
    executeStoryChoice('ch2_m5_keep_self', char, ctx);
    expect(char.silver).toBe(3000);

    // Anti-spoiler gate for ch2 end discussion post
    expect(canViewSeededPost('post_story_discuss_ch2_end', ['act_10030_03a', 'act_20000_04'])).toBe(false);
    expect(canViewSeededPost('post_story_discuss_ch2_end', ['act_10030_03a', 'act_20000_05'])).toBe(true);

    const impact = buildStoryImpactSummary({
      completedActs: ['act_10030_03a', ...ch2Ids],
      chosenChoices: { act_20000_01: 'ch2_m1_keep_sample', act_20000_05: 'ch2_m5_give_princess' }
    });
    expect(impact.openThreads.some((t) => t.id === 'thread_ch2_potion_truth')).toBe(true);
    expect(impact.forumContribution.unlockedDiscussionPostIds).toContain('post_story_discuss_ch2_end');
  });
});
