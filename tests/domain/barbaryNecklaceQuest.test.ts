import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';

describe('Ticket 05: Sidequest QL20101 Barbary Necklace Wiring', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.completedActs = ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05', 'act_10000_06'];
  });

  it('progresses sequentially from act_10101_01 through act_10101_06', () => {
    terminalStore.currentStoryActId = 'act_10101_01';
    terminalStore.completeAct('act_10101_01');
    expect(terminalStore.currentStoryActId).toBe('act_10101_02');

    terminalStore.completeAct('act_10101_02');
    expect(terminalStore.currentStoryActId).toBe('act_10101_03');

    terminalStore.completeAct('act_10101_03');
    expect(terminalStore.currentStoryActId).toBe('act_10101_04');

    terminalStore.completeAct('act_10101_04');
    expect(terminalStore.currentStoryActId).toBe('act_10101_05');

    terminalStore.completeAct('act_10101_05');
    expect(terminalStore.currentStoryActId).toBe('act_10101_06');
  });

  it('marks act_10101_06 completed and advances to act_10101_07 on borrow_strange_knife', () => {
    terminalStore.currentStoryActId = 'act_10101_06';
    terminalStore.character.silver = 6000;

    terminalStore.handleStoryChoice('borrow_strange_knife');

    expect(terminalStore.character.silver).toBe(1000);
    expect(terminalStore.completedActs).toContain('act_10101_06');
    expect(terminalStore.currentStoryActId).toBe('act_10101_07');
  });

  it('branches act_10101_07 to act_10101_08a for hideout choices, and act_10101_08b for noble choice', () => {
    // Hideout choice
    terminalStore.currentStoryActId = 'act_10101_07';
    terminalStore.handleStoryChoice('barbary_branch_give_knife');
    expect(terminalStore.completedActs).toContain('act_10101_07');
    expect(terminalStore.currentStoryActId).toBe('act_10101_08a');

    // Noble choice
    terminalStore.currentStoryActId = 'act_10101_07';
    terminalStore.handleStoryChoice('barbary_branch_return_mansion');
    expect(terminalStore.completedActs).toContain('act_10101_07');
    expect(terminalStore.currentStoryActId).toBe('act_10101_08b');
  });
});
