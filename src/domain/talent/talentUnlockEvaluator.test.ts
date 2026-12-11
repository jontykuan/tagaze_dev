import { describe, it, expect } from 'vitest';
import { isTalentUnlocked } from './talentUnlockEvaluator';
import type { MasterTalent } from './types';

describe('Slice 54: Talent Unlock Evaluator', () => {
  const mockTalent: MasterTalent = {
    id: 't_hum_str_1',
    race: 'human',
    name: '力量 I',
    description: 'STR +1',
    unlock: {
      counters: { physical_damage_dealt: 3000 }
    },
    modifiers: {
      attributes: { STR: 1 }
    }
  };

  it('returns true when all required counters meet or exceed thresholds', () => {
    const currentCounters = { physical_damage_dealt: 3500 };
    expect(isTalentUnlocked(mockTalent, currentCounters)).toBe(true);
  });

  it('returns false when any required counter is insufficient', () => {
    const currentCounters = { physical_damage_dealt: 2000 };
    expect(isTalentUnlocked(mockTalent, currentCounters)).toBe(false);
  });

  it('returns true if unlock conditions are empty', () => {
    const freeTalent: MasterTalent = {
      ...mockTalent,
      unlock: {}
    };
    expect(isTalentUnlocked(freeTalent, {})).toBe(true);
  });
});
