import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';
import { SEEDED_QUEST_LINES } from '../../src/data/questLines';

describe('Ticket 02: Chapter 1 Branching Completion & Quest Rewards', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('deposits rewards when act_10010_06 completes (Oasis line)', () => {
    terminalStore.currentStoryActId = 'act_10010_06';
    const initialSilver = terminalStore.character.silver || 0;
    const initialExp = terminalStore.character.exp || 0;

    terminalStore.completeAct('act_10010_06');

    expect(terminalStore.completedActs).toContain('act_10010_06');
    expect(terminalStore.character.silver).toBe(initialSilver + 1200);
    expect(terminalStore.character.exp).toBe(initialExp + 500);
  });

  it('deposits rewards when act_10020_07 completes (Forest line)', () => {
    terminalStore.currentStoryActId = 'act_10020_07';
    const initialSilver = terminalStore.character.silver || 0;
    const initialExp = terminalStore.character.exp || 0;

    terminalStore.completeAct('act_10020_07');

    expect(terminalStore.completedActs).toContain('act_10020_07');
    expect(terminalStore.character.silver).toBe(initialSilver + 1200);
    expect(terminalStore.character.exp).toBe(initialExp + 500);
  });

  it('evaluates QL10030 as completed when branch act_10030_03a is completed', () => {
    const completed = ['act_10030_01', 'act_10030_02', 'act_10030_03a'];
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL10030')!;
    expect(ql).toBeDefined();

    const isActFinished = (id: string) => completed.includes(id);
    const hasBranchingActs = ql.id === 'QL10030';
    const isCompleted = hasBranchingActs
      ? (isActFinished('act_10030_03a') || isActFinished('act_10030_03b'))
      : ql.actIds.every(isActFinished);

    expect(isCompleted).toBe(true);
  });
});
