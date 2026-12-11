import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../src/mobile/store/terminalStore';

describe('Ticket 06: Town Sidequests QL20102 to QL20107 Fixes', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.completedActs = ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05', 'act_10000_06'];
  });

  it('progresses act_10107_01 through act_10107_04 sequentially', () => {
    terminalStore.currentStoryActId = 'act_10107_01';
    terminalStore.completeAct('act_10107_01');
    expect(terminalStore.currentStoryActId).toBe('act_10107_02');

    terminalStore.completeAct('act_10107_02');
    expect(terminalStore.currentStoryActId).toBe('act_10107_03');

    terminalStore.completeAct('act_10107_03');
    expect(terminalStore.currentStoryActId).toBe('act_10107_04');
  });

  it('completes act_10107_04 and grants 1500 silver, 600 exp, 30 reputation', () => {
    terminalStore.currentStoryActId = 'act_10107_04';
    const initSilver = terminalStore.character.silver || 0;
    const initExp = terminalStore.character.exp || 0;
    const initRep = terminalStore.character.reputation || 0;

    terminalStore.completeAct('act_10107_04');

    expect(terminalStore.completedActs).toContain('act_10107_04');
    expect(terminalStore.character.silver).toBe(initSilver + 1500);
    expect(terminalStore.character.exp).toBe(initExp + 600);
    expect(terminalStore.character.reputation).toBe(initRep + 30);
  });

  it('marks completed acts when choices guard_supply_submit_materials and dispatch_escort execute', () => {
    terminalStore.currentStoryActId = 'act_10107_02';
    terminalStore.handleStoryChoice('guard_supply_submit_materials');
    expect(terminalStore.completedActs).toContain('act_10107_02');
    expect(terminalStore.currentStoryActId).toBe('act_10107_03');

    terminalStore.handleStoryChoice('guard_supply_dispatch_escort');
    expect(terminalStore.completedActs).toContain('act_10107_03');
    expect(terminalStore.currentStoryActId).toBe('act_10107_04');
  });
});
