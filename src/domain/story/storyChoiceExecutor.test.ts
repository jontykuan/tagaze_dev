import { describe, it, expect } from 'vitest';
import { executeStoryChoice } from './storyChoiceExecutor';

describe('executeStoryChoice', () => {
  it('learns SK10101 / SK10401 idempotently into learnedSkills and skills map', () => {
    const char: any = { id: 'c1', learnedSkills: [], skills: {}, inventory: [] };
    const r1 = executeStoryChoice('SK10101', char, { currentActId: 'act_10000_04', completedActs: [] });
    expect(r1.applied).toBe(true);
    expect(char.learnedSkills).toEqual(['SK10101']);
    expect(char.skills).toEqual({ SK10101: 1 });

    const r2 = executeStoryChoice('SK10101', char, { currentActId: 'act_10000_04', completedActs: [] });
    expect(r2.applied).toBe(true);
    expect(char.learnedSkills).toEqual(['SK10101']);
  });

  it('handles borrow_strange_knife silver deduction and insufficient silver rejection', () => {
    const poor: any = { id: 'c1', silver: 1000, inventory: [], flags: {} };
    const failRes = executeStoryChoice('borrow_strange_knife', poor, { currentActId: 'act_10101_06', completedActs: [] });
    expect(failRes.applied).toBe(false);
    expect(poor.silver).toBe(1000);

    const rich: any = { id: 'c1', silver: 3000, inventory: [], flags: {} };
    const okRes = executeStoryChoice('borrow_strange_knife', rich, { currentActId: 'act_10101_06', completedActs: [] });
    expect(okRes.applied).toBe(true);
    expect(rich.silver).toBe(1000);
    expect(rich.inventory).toEqual([{ itemId: 'WP02901', quantity: 1 }]);
    expect(okRes.nextActId).toBe('act_10101_07');
  });

  it('records stance flags for ql20116_stance_restoration', () => {
    const char: any = { id: 'c1', flags: {} };
    const res = executeStoryChoice('ql20116_stance_restoration', char, { currentActId: 'act_10116_01', completedActs: [] });
    expect(res.applied).toBe(true);
    expect(char.flags.stance_ql20116).toBe('RESTORATION');
  });

  it('grants skill, silver, exp, rep and completes act for ql20108_track_a_skill_disassemble', () => {
    const char: any = { id: 'c1', silver: 0, exp: 0, reputation: 0, learnedSkills: [], skills: {} };
    const res = executeStoryChoice('ql20108_track_a_skill_disassemble', char, { currentActId: 'act_10108_02', completedActs: [] });
    expect(res.applied).toBe(true);
    expect(char.learnedSkills).toEqual(['SK40206']);
    expect(char.silver).toBe(1000);
    expect(char.exp).toBe(500);
    expect(char.reputation).toBe(15);
    expect(res.completedActIds).toEqual(['act_10108_02']);
  });

  it('consumes { itemId, quantity } objects in deliver_sobering_materials and grants CS11007', () => {
    const char: any = {
      id: 'c1',
      inventory: [
        { itemId: 'MT41005', quantity: 1 },
        { itemId: 'MT41004', quantity: 1 },
        { itemId: 'CS11001', quantity: 1 },
        { itemId: 'MT21005', quantity: 2 }
      ]
    };
    const res = executeStoryChoice('deliver_sobering_materials', char, { currentActId: 'act_10102_02', completedActs: [] });
    expect(res.applied).toBe(true);
    expect(char.inventory).toEqual([
      { itemId: 'MT21005', quantity: 1 },
      { itemId: 'CS11007', quantity: 1 }
    ]);
    expect(res.completedActIds).toEqual(['act_10102_02']);
  });
});
