import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { validateStoryOrderAndChoice } from '../event/storyPrerequisiteGuard';
import { executeStoryChoice } from './storyChoiceExecutor';
import { buildStoryImpactSummary } from './storyImpact';
import { canViewSeededPost } from '../../data/forumSeedPosts';

describe('Stage 3 Part 3 (3-3: Northland Town — Acts 4-1 to 4-3)', () => {
  const actIds = ['act_40000_01', 'act_40000_02', 'act_40000_03'];

  it('defines Acts 4-1 to 4-3, QL40000, and Northland B/A commissions', () => {
    for (const id of actIds) {
      expect(SEEDED_QUEST_ACTS.some((a) => a.id === id)).toBe(true);
    }
    const ql = SEEDED_QUEST_LINES.find((q) => q.id === 'QL40000');
    expect(ql?.actIds).toEqual(actIds);

    const cmB = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40505');
    const cmA = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40603');
    expect(cmB?.rank).toBe('B');
    expect(cmB?.requiredAct).toBe('act_40000_01');
    expect(cmA?.rank).toBe('A');
    expect(cmA?.requiredAct).toBe('act_40000_02');
  });

  it('gates act_40000_01 behind act_30000_08 and enforces sequential progression', () => {
    const a1 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_40000_01')!;
    const a3 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_40000_03')!;
    expect(validateStoryOrderAndChoice(a1, SEEDED_QUEST_ACTS, ['act_30000_07']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a1, SEEDED_QUEST_ACTS, ['act_30000_08']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(a3, SEEDED_QUEST_ACTS, ['act_40000_01']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a3, SEEDED_QUEST_ACTS, ['act_40000_01', 'act_40000_02']).allowed).toBe(true);
  });

  it('persists Northland choices, grants finale reward once, and gates post_story_discuss_north', () => {
    const char: any = { id: 'char_north', silver: 0, exp: 0, reputation: 0, flags: {} };
    const ctx = { currentActId: 'act_40000_01', completedActs: ['act_30000_08'], currentNodeIndex: 0 };

    expect(executeStoryChoice('ch4_m1_take_trial', char, ctx).applied).toBe(true);
    expect(char.flags.ch4_m1_entry_method).toBe('passed_trial');

    expect(executeStoryChoice('ch4_m3_hand_to_helga', char, ctx).applied).toBe(true);
    expect(char.silver).toBe(5500);
    expect(char.exp).toBe(2800);
    expect(char.reputation).toBe(35);

    executeStoryChoice('ch4_m3_interrogate_private', char, ctx);
    expect(char.silver).toBe(5500);

    expect(canViewSeededPost('post_story_discuss_north', ['act_40000_02'])).toBe(false);
    expect(canViewSeededPost('post_story_discuss_north', ['act_40000_03'])).toBe(true);

    const impact = buildStoryImpactSummary({
      completedActs: ['act_30000_08', ...actIds],
      chosenChoices: { act_40000_03: 'ch4_m3_hand_to_helga' }
    });
    expect(impact.openThreads.some((t) => t.id === 'thread_north_third_party')).toBe(true);
    expect(impact.forumContribution.unlockedDiscussionPostIds).toContain('post_story_discuss_north');
  });
});
