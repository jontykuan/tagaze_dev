import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';
import { SEEDED_QUEST_LINES } from '../../src/data/questLines';

describe('Ticket 01: Prologue Act 05-06 Progression & Friend Unlock', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('declares act_10000_06 inside QL10000.actIds', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL10000');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toContain('act_10000_06');
  });

  it('transitions from act_10000_05 to act_10000_06 upon completeAct', () => {
    terminalStore.currentStoryActId = 'act_10000_05';
    terminalStore.completeAct('act_10000_05');

    expect(terminalStore.completedActs).toContain('act_10000_05');
    expect(terminalStore.currentStoryActId).toBe('act_10000_06');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
  });

  it('completes act_10000_06, deposits QL10000 rewards, unlocks 4 friends and transitions to act_10010_01', () => {
    terminalStore.currentStoryActId = 'act_10000_06';
    const initialSilver = terminalStore.character.silver || 0;
    const initialExp = terminalStore.character.exp || 0;
    const initialRep = terminalStore.character.reputation || 0;

    terminalStore.completeAct('act_10000_06');

    expect(terminalStore.completedActs).toContain('act_10000_06');
    expect(terminalStore.character.silver).toBe(initialSilver + 500);
    expect(terminalStore.character.exp).toBe(initialExp + 100);
    expect(terminalStore.character.reputation).toBe(initialRep + 5);

    // 4 tavern companions unlocked in dbFriends
    const friendNames = terminalStore.dbFriends.map(f => f.name);
    expect(friendNames).toContain('波波米勒');
    expect(friendNames).toContain('帕孚拉底');
    expect(friendNames).toContain('安達姆');
    expect(friendNames).toContain('亞德菈');

    // Transitions to Chapter 1 Oasis Line
    expect(terminalStore.currentStoryActId).toBe('act_10010_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
  });
});
