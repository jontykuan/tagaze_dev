import { describe, it, expect } from 'vitest';
import {
  createVotingEvent,
  castVote,
  resolveVotingEvent,
  triggerQTEPrompt,
  resolveQTEPrompt
} from './voting';

describe('Async Event Voting & Non-Synchronous QTE (Issue 7)', () => {
  it('should initialize a 15-minute async voting event with options and default fallback', () => {
    const event = createVotingEvent('evt_ruins', '發現古斯提爾封印遺跡', '前方有古代符文封印門，請選擇隊伍行動。');

    expect(event.title).toBe('發現古斯提爾封印遺跡');
    expect(event.status).toBe('voting');
    expect(event.options).toHaveLength(3);
    expect(event.options.some((o) => o.isDefaultFallback)).toBe(true);
  });

  it('should count Party Leader votes as 2 votes and Members as 1 vote', () => {
    let event = createVotingEvent('evt_ruins', '發現遺跡', '描述');

    // Leader votes Option A (2 votes)
    event = castVote(event, 'char_leader', 'opt_a', true);
    // Member 1 votes Option B (1 vote)
    event = castVote(event, 'char_mem1', 'opt_b', false);

    const tallyA = event.options.find((o) => o.id === 'opt_a')?.voteCount;
    const tallyB = event.options.find((o) => o.id === 'opt_b')?.voteCount;

    expect(tallyA).toBe(2);
    expect(tallyB).toBe(1);
  });

  it('should resolve voting event by majority decision or default fallback on tie', () => {
    let event = createVotingEvent('evt_ruins', '發現遺跡', '描述');

    // Leader votes Option B (2 votes)
    event = castVote(event, 'char_leader', 'opt_b', true);
    // Member 1 votes Option A (1 vote)
    event = castVote(event, 'char_mem1', 'opt_a', false);

    const resolution = resolveVotingEvent(event);
    expect(resolution.selectedOptionId).toBe('opt_b');
    expect(resolution.winningOptionText).toContain('繞道');
  });

  it('should resolve QTE micro-interaction with +15% to +30% proficiency bonus without blocking game state', () => {
    const qte = triggerQTEPrompt('sk_slash', '連環斬');

    // High accuracy QTE tap (1.0 accuracy)
    const resultAcc = resolveQTEPrompt(qte, 1.0);
    expect(resultAcc.proficiencyBonusPercent).toBe(30);

    // Low accuracy QTE tap (0 accuracy)
    const resultLow = resolveQTEPrompt(qte, 0);
    expect(resultLow.proficiencyBonusPercent).toBe(15);
  });
});
