import { describe, it, expect } from 'vitest';
import { calculateTalentCapacity, canActivateTalent, toggleTalentWithConstraints, calculateLiberatedExtraSkillSlots } from './talentCapacityEngine';
import type { MasterTalent } from './types';

describe('TalentCapacityEngine (Capacity by White Base Stats & Exclusive Groups)', () => {
  it('calculates talent slots strictly from pure base (white) VIT and SPR', () => {
    // formula: BaseSlots (5) + Math.floor((VIT + SPR) / 4)
    expect(calculateTalentCapacity(10, 10)).toBe(10); // 5 + 5 = 10
    expect(calculateTalentCapacity(5, 5)).toBe(7);   // 5 + 2 = 7
  });

  it('rejects activation if capacity limit is reached for non-passive-pass talents', () => {
    const maxSlots = 2;
    const currentActive: MasterTalent[] = [
      { id: 't1', name: 'T1', description: '', unlock: {}, modifiers: {} },
      { id: 't2', name: 'T2', description: '', unlock: {}, modifiers: {} }
    ];
    const candidate: MasterTalent = { id: 't3', name: 'T3', description: '', unlock: {}, modifiers: {} };

    const check = canActivateTalent(currentActive, candidate, maxSlots);
    expect(check.allowed).toBe(false);
    expect(check.reason).toBe('CAPACITY_EXCEEDED');
  });

  it('allows passive pass talents (like JiangLing or QianMian) to activate without consuming slot', () => {
    const maxSlots = 2;
    const currentActive: MasterTalent[] = [
      { id: 't1', name: 'T1', description: '', unlock: {}, modifiers: {} },
      { id: 't2', name: 'T2', description: '', unlock: {}, modifiers: {} }
    ];
    const passCandidate: MasterTalent = {
      id: 't_jiang_ling',
      name: '降靈術',
      description: '',
      unlock: {},
      modifiers: {},
      isPassivePass: true
    };

    const check = canActivateTalent(currentActive, passCandidate, maxSlots);
    expect(check.allowed).toBe(true);
  });

  it('rejects activating a talent belonging to the same exclusiveGroup', () => {
    const maxSlots = 5;
    const currentActive: MasterTalent[] = [
      { id: 'qianmian_str', name: '千面-孤注', description: '', unlock: {}, modifiers: {}, exclusiveGroup: 'halfling_qianmian' }
    ];
    const conflictCandidate: MasterTalent = {
      id: 'qianmian_agi',
      name: '千面-捷徑',
      description: '',
      unlock: {},
      modifiers: {},
      exclusiveGroup: 'halfling_qianmian'
    };

    const check = canActivateTalent(currentActive, conflictCandidate, maxSlots);
    expect(check.allowed).toBe(false);
    expect(check.reason).toBe('EXCLUSIVE_CONFLICT');
  });

  it('calculates liberated extra skill slots from passive talents without requiring slot equipping', () => {
    const allTalents: MasterTalent[] = [
      { id: 't_tactics_1', name: '戰術心智 I', description: '', unlock: {}, modifiers: { extraSkillSlots: 1 } as any },
      { id: 't_tactics_2', name: '戰術心智 II', description: '', unlock: {}, modifiers: { extraSkillSlots: 1 } as any },
      { id: 't_other', name: '其他天賦', description: '', unlock: {}, modifiers: {} }
    ];

    expect(calculateLiberatedExtraSkillSlots(['t_tactics_1'], allTalents)).toBe(1);
    expect(calculateLiberatedExtraSkillSlots(['t_tactics_1', 't_tactics_2'], allTalents)).toBe(2);
    expect(calculateLiberatedExtraSkillSlots(['t_other'], allTalents)).toBe(0);
    expect(calculateLiberatedExtraSkillSlots([], allTalents)).toBe(0);
  });
});
