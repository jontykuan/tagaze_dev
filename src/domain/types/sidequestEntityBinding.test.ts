import { describe, it, expect } from 'vitest';
import { resolveSidequestNumericId } from './sidequestEntityBinding';

describe('Slice 13: Sidequest Entity Code Registry', () => {
  it('Scenario: Resolve numeric code from entity string key', () => {
    const teynaQuest = resolveSidequestNumericId('quest_side_teyna');
    expect(teynaQuest).toEqual({ prefix: 'Q', code: 10106, fullCode: 'Q10106' });

    const guardComm = resolveSidequestNumericId('comm_side_guard_escort');
    expect(guardComm).toEqual({ prefix: 'C', code: 40302, fullCode: 'C40302' });

    const dawnstarFlower = resolveSidequestNumericId('item_dawnstar_flower');
    expect(dawnstarFlower).toEqual({ prefix: 'I', code: 20021, fullCode: 'I20021' });

    const sanaiSkill = resolveSidequestNumericId('skill_sanai_coin_toss');
    expect(sanaiSkill).toEqual({ prefix: 'S', code: 30101, fullCode: 'S30101' });
  });
});
