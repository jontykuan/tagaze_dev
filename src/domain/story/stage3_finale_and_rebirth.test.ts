import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { validateStoryOrderAndChoice } from '../event/storyPrerequisiteGuard';
import { executeStoryChoice } from './storyChoiceExecutor';
import { computeRebirthExpRetention } from '../character/rebirth';
import { buildStoryImpactSummary } from './storyImpact';
import { canViewSeededPost } from '../../data/forumSeedPosts';

describe('Stage 3 Part 4 (3-4: Chapter 3, Climax, Finale Acts 5-1 to 7-3, S-rank commissions, and Rebirth)', () => {
  const allEndgameIds = [
    'act_50000_01', 'act_50000_02', 'act_50000_03',
    'act_60000_01', 'act_60000_02', 'act_60000_03',
    'act_70000_01', 'act_70000_02', 'act_70000_03'
  ];

  it('defines all 9 endgame acts, QL50000/60000/70000, and 3 progressive S-rank commissions', () => {
    for (const id of allEndgameIds) {
      expect(SEEDED_QUEST_ACTS.some((a) => a.id === id)).toBe(true);
    }
    expect(SEEDED_QUEST_LINES.find((q) => q.id === 'QL50000')?.actIds).toEqual(['act_50000_01', 'act_50000_02', 'act_50000_03']);
    expect(SEEDED_QUEST_LINES.find((q) => q.id === 'QL60000')?.actIds).toEqual(['act_60000_01', 'act_60000_02', 'act_60000_03']);
    expect(SEEDED_QUEST_LINES.find((q) => q.id === 'QL70000')?.actIds).toEqual(['act_70000_01', 'act_70000_02', 'act_70000_03']);

    const sComms = SEEDED_COMMISSIONS.filter((c) => c.rank === 'S');
    expect(sComms.length).toBe(3);
    expect(sComms.map((c) => c.requiredAct)).toEqual(['act_50000_02', 'act_60000_01', 'act_60000_03']);
  });

  it('enforces chapter prereq chain from act_40000_03 through act_70000_03', () => {
    const a51 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_50000_01')!;
    const a61 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_60000_01')!;
    const a71 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_70000_01')!;
    expect(validateStoryOrderAndChoice(a51, SEEDED_QUEST_ACTS, ['act_40000_02']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a51, SEEDED_QUEST_ACTS, ['act_40000_03']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(a61, SEEDED_QUEST_ACTS, ['act_50000_02']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a61, SEEDED_QUEST_ACTS, ['act_50000_03']).allowed).toBe(true);
    expect(validateStoryOrderAndChoice(a71, SEEDED_QUEST_ACTS, ['act_60000_02']).allowed).toBe(false);
    expect(validateStoryOrderAndChoice(a71, SEEDED_QUEST_ACTS, ['act_60000_03']).allowed).toBe(true);
  });

  it('applies rebirth EXP retention (50% / x0.8 / 10% floor) and resets story & faction flags for NG+', () => {
    expect(computeRebirthExpRetention(0)).toBe(0.5);
    expect(computeRebirthExpRetention(1)).toBe(0.4);
    expect(computeRebirthExpRetention(2)).toBe(0.32);
    expect(computeRebirthExpRetention(10)).toBe(0.1);

    const char: any = {
      id: 'char_rebirth',
      exp: 10000,
      silver: 0,
      reputation: 0,
      rebirthCount: 0,
      stirSecretKey: true,
      completedActs: ['act_10030_03a', ...allEndgameIds],
      flags: {
        stir_secret_unlocked: true,
        stir_awakened_key: true,
        chosen_choices: { act_10030_02: 'stir_answer_call' }
      }
    };
    const ctx = { currentActId: 'act_70000_03', completedActs: [...char.completedActs], currentNodeIndex: 1 };

    const rbRes = executeStoryChoice('ch7_m3_trigger_rebirth', char, ctx);
    expect(rbRes.applied).toBe(true);
    expect(char.rebirthCount).toBe(1);
    expect(char.rebirthQuestUnlocked).toBe(true);
    expect(char.exp).toBe(5000);
    expect(char.completedActs).toEqual([]);
    expect(char.currentStoryActId).toBe('act_10000_00');
    expect(char.stirSecretKey).toBe(false);
    expect(char.flags.stir_secret_unlocked).toBeUndefined();
    expect(char.flags.chosen_choices).toEqual({});

    expect(canViewSeededPost('post_story_discuss_finale', ['act_70000_02'])).toBe(false);
    expect(canViewSeededPost('post_story_discuss_finale', ['act_70000_03'])).toBe(true);

    const impact = buildStoryImpactSummary({
      completedActs: ['act_70000_03'],
      chosenChoices: { act_70000_03: 'ch7_m3_stay_world' }
    });
    expect(impact.openThreads.some((t) => t.id === 'thread_finale_rebirth')).toBe(true);
    expect(impact.forumContribution.unlockedDiscussionPostIds).toContain('post_story_discuss_finale');
  });
});
