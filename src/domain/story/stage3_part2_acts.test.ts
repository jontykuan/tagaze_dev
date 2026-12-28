import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { validateStoryOrderAndChoice } from '../event/storyPrerequisiteGuard';
import { executeStoryChoice } from './storyChoiceExecutor';
import { buildStoryImpactSummary } from './storyImpact';
import { canViewSeededPost } from '../../data/forumSeedPosts';

describe('Stage 3 Part 2 (3-2: Acts 3-5 to 3-8 — Underground Palace & Subterranean River)', () => {
  const actIds = ['act_30000_05', 'act_30000_06', 'act_30000_07', 'act_30000_08'];

  it('defines all 4 acts and QL30010 quest line adhering to rulings 4A, 6C, and 13', () => {
    for (const id of actIds) {
      expect(SEEDED_QUEST_ACTS.some((a) => a.id === id)).toBe(true);
    }
    const ql = SEEDED_QUEST_LINES.find((q) => q.id === 'QL30010');
    expect(ql?.actIds).toEqual(actIds);

    const act5 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_05')!;
    const act5Text = act5.nodes.map((n) => n.text).join('\n');
    expect(act5Text).toContain('自動人偶');
    expect(act5Text).toContain('圖紙與鍛造材料需分開蒐集');

    const act8 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_08')!;
    const act8Text = act8.nodes.map((n) => n.text).join('\n');
    expect(act8Text).toContain('懸置');
  });

  it('enforces sequential progression from act_30000_04 through act_30000_08', () => {
    const a5 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_05')!;
    const a8 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_30000_08')!;
    expect(validateStoryOrderAndChoice(a5, SEEDED_QUEST_ACTS, ['act_30000_03']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a5, SEEDED_QUEST_ACTS, ['act_30000_04']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(a8, SEEDED_QUEST_ACTS, ['act_30000_06']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a8, SEEDED_QUEST_ACTS, ['act_30000_07']).allowed).toBe(true);
  });

  it('persists choices, awards finale reward once, and gates post_story_discuss_ch3_p2', () => {
    const char: any = { id: 'char_s3p2', silver: 0, exp: 0, reputation: 0, flags: {} };
    const ctx = { currentActId: 'act_30000_05', completedActs: ['act_30000_04'], currentNodeIndex: 0 };

    expect(executeStoryChoice('ch3_m5_save_people', char, ctx).applied).toBe(true);
    expect(char.flags.ch3_m5_palace_priority).toBe('save_people');

    expect(executeStoryChoice('ch3_m7_give_sanai', char, ctx).applied).toBe(true);
    expect(char.flags.ch3_m7_witch_letter_holder).toBe('sanai');

    expect(executeStoryChoice('ch3_m8_public_trial', char, ctx).applied).toBe(true);
    expect(char.silver).toBe(5000);
    expect(char.exp).toBe(2400);
    expect(char.reputation).toBe(30);

    // Repeat finale choice does not double-reward
    executeStoryChoice('ch3_m8_release_quietly', char, ctx);
    expect(char.silver).toBe(5000);

    expect(canViewSeededPost('post_story_discuss_ch3_p2', ['act_30000_07'])).toBe(false);
    expect(canViewSeededPost('post_story_discuss_ch3_p2', ['act_30000_08'])).toBe(true);

    const impact = buildStoryImpactSummary({
      completedActs: ['act_30000_04', ...actIds],
      chosenChoices: { act_30000_08: 'ch3_m8_public_trial' }
    });
    expect(impact.openThreads.some((t) => t.id === 'thread_ch3_palace_and_river')).toBe(true);
    expect(impact.forumContribution.unlockedDiscussionPostIds).toContain('post_story_discuss_ch3_p2');
  });
});
