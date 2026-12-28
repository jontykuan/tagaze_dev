import { describe, it, expect } from 'vitest';
import {
  buildStoryImpactSummary,
  evaluateForumBadges,
  isValidDiscussionReplyContent
} from './storyImpact';

describe('storyImpact domain module', () => {
  it('hides locked openThreads and discussion posts for fresh characters (zero spoilers)', () => {
    const summary = buildStoryImpactSummary({
      completedActs: [],
      chosenChoices: {},
      completedMissionIds: [],
      repliedSystemPostIds: []
    });

    expect(summary.factionStance).toBe('undecided');
    expect(summary.recordedChoices).toEqual([]);
    expect(summary.openThreads).toEqual([]);
    expect(summary.forumContribution.unlockedDiscussionPostIds).toEqual([]);
    expect(summary.forumContribution.unrepliedDiscussionPostIds).toEqual([]);
    expect(summary.forumContribution.badges).toEqual([]);
  });

  it('reveals prologue thread and discussion post only after corresponding acts are completed', () => {
    const midPrologue = buildStoryImpactSummary({
      completedActs: ['act_10000_00']
    });
    expect(midPrologue.openThreads.map((t) => t.id)).toEqual(['thread_amnesia_origin']);
    expect(midPrologue.openThreads[0].discussionPostId).toBeUndefined();
    expect(midPrologue.forumContribution.unlockedDiscussionPostIds).toEqual([]);

    const donePrologue = buildStoryImpactSummary({
      completedActs: ['act_10000_00', 'act_10000_06']
    });
    expect(donePrologue.openThreads[0].discussionPostId).toBe('post_story_discuss_prologue');
    expect(donePrologue.forumContribution.unlockedDiscussionPostIds).toEqual([
      'post_story_discuss_prologue'
    ]);
    expect(donePrologue.forumContribution.unrepliedDiscussionPostIds).toEqual([
      'post_story_discuss_prologue'
    ]);
  });

  it('tracks factionStance, recordedChoices, and forum badges accurately', () => {
    const summary = buildStoryImpactSummary({
      completedActs: ['act_10000_00', 'act_10000_06', 'act_10010_06', 'act_10030_03a'],
      chosenChoices: {
        act_10000_04: 'SK10101',
        act_10030_02: 'stir_answer_call'
      },
      completedMissionIds: ['CM40001'],
      repliedSystemPostIds: ['post_story_discuss_prologue', 'post_story_discuss_oasis']
    });

    expect(summary.factionStance).toBe('stir');
    expect(summary.recordedChoices).toHaveLength(2);
    expect(summary.completedCommissionsCount).toBe(1);
    expect(summary.forumContribution.badges.map((b) => b.id)).toEqual([
      'chronicler_initiate',
      'story_theorist'
    ]);
    expect(summary.forumContribution.unrepliedDiscussionPostIds).toEqual([
      'post_story_discuss_ch1_branch'
    ]);
  });

  it('validates minimum reply length ignoring whitespace and evaluates all badge tiers', () => {
    expect(isValidDiscussionReplyContent('   太短   ')).toBe(false);
    expect(isValidDiscussionReplyContent('我認為綠洲偏移與古代機關有關')).toBe(true);
    expect(evaluateForumBadges(['a', 'a', 'b', 'c', 'd']).map((b) => b.id)).toEqual([
      'chronicler_initiate',
      'story_theorist',
      'lore_coauthor'
    ]);
  });
});
