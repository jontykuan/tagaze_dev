import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from './terminalStore';

describe('TerminalStore Mode Switch & Formula Slot Pointer (Slice A3)', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.skillThresholdMode = 'simple';
    terminalStore.skillThresholds = {};
    terminalStore.formulaSlots = [null, null, null];
  });

  it('resets all skill thresholds to ALWAYS when switching from advanced to simple', () => {
    terminalStore.skillThresholdMode = 'advanced';
    terminalStore.skillThresholds = {
      'SK10102': { slot: 1 },
      'SK30102': { slot: 2 }
    };

    terminalStore.setSkillThresholdMode('simple');
    expect(terminalStore.skillThresholdMode).toBe('simple');
    expect(terminalStore.skillThresholds['SK10102']).toEqual({ type: 'ALWAYS' });
    expect(terminalStore.skillThresholds['SK30102']).toEqual({ type: 'ALWAYS' });
  });

  it('resets all skill formula assignments to null (empty) when switching from simple to advanced', () => {
    terminalStore.skillThresholdMode = 'simple';
    terminalStore.skillThresholds = {
      'SK10102': { type: 'SELF_HP_LT', value: 30 },
      'SK30102': { type: 'ALWAYS' }
    };

    terminalStore.setSkillThresholdMode('advanced');
    expect(terminalStore.skillThresholdMode).toBe('advanced');
    expect(terminalStore.skillThresholds['SK10102']).toBeNull();
    expect(terminalStore.skillThresholds['SK30102']).toBeNull();
  });

  it('allows updating formula slots and referencing by slot index', () => {
    const testNodes = [{ metric: 'HP_PCT' as const, op: '<' as const, value: 50 }];
    terminalStore.updateFormulaSlot(0, testNodes);
    expect(terminalStore.formulaSlots[0]).toEqual(testNodes);

    terminalStore.setSkillThreshold('SK10102', { slot: 1 });
    expect(terminalStore.skillThresholds['SK10102']).toEqual({ slot: 1 });
  });
});
