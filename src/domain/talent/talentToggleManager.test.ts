import { describe, it, expect } from 'vitest';
import { toggleTalent, aggregateTalentModifiers } from './talentToggleManager';
import type { MasterTalent } from './types';

describe('Slice 55: Talent Toggle & Green Stat Aggregator', () => {
  it('toggles a talent on and off in active list', () => {
    let active = toggleTalent([], 't_str_1');
    expect(active).toEqual(['t_str_1']);

    active = toggleTalent(active, 't_str_1');
    expect(active).toEqual([]);
  });

  it('aggregates green attribute modifiers from active talents', () => {
    const t1: MasterTalent = {
      id: 't_str_1',
      race: 'human',
      name: '力量 I',
      description: 'STR +1',
      unlock: {},
      modifiers: { attributes: { STR: 1 } }
    };
    const t2: MasterTalent = {
      id: 't_int_2',
      race: 'human',
      name: '智力 II',
      description: 'INT +2',
      unlock: {},
      modifiers: { attributes: { INT: 2, STR: 1 }, agCostReduction: 0.1 }
    };

    const aggregated = aggregateTalentModifiers([t1, t2]);
    expect(aggregated.attributes.STR).toBe(2);
    expect(aggregated.attributes.INT).toBe(2);
    expect(aggregated.agCostReduction).toBeCloseTo(0.1);
  });
});
