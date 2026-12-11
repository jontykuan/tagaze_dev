import { describe, it, expect } from 'vitest';
import { findAvailableSyntheses, executeSynthesis } from './talentSynthesisEngine';
import type { MasterTalent } from './types';

describe('Slice 56: Talent Synthesis Engine', () => {
  const recipes: MasterTalent[] = [
    {
      id: 't_merchant_1',
      race: 'human',
      name: '市井小販',
      description: '買入-3%、賣出+3%',
      unlock: {},
      modifiers: {},
      synthesizedFrom: ['t_bar_1', 't_bar_2']
    },
    {
      id: 't_warlord_1',
      race: 'human',
      name: '戰陣中堅',
      description: '群體強化',
      unlock: {},
      modifiers: {},
      synthesizedFrom: ['t_str_1', 't_swarm_1']
    }
  ];

  it('identifies synthesizable recipes with exact matches and higher-tier subsumption', () => {
    // Has exact t_bar_1, t_bar_2
    const available1 = findAvailableSyntheses(['t_bar_1', 't_bar_2'], recipes);
    expect(available1.map(r => r.id)).toContain('t_merchant_1');

    // Has t_str_2 (subsumes t_str_1) and t_swarm_1
    const available2 = findAvailableSyntheses(['t_str_2', 't_swarm_1'], recipes);
    expect(available2.map(r => r.id)).toContain('t_warlord_1');
  });

  it('executes synthesis and completely purges all material talents', () => {
    const owned = ['t_bar_1', 't_bar_2', 't_unrelated'];
    const res = executeSynthesis(owned, 't_merchant_1', recipes);

    expect(res.success).toBe(true);
    expect(res.newOwnedIds).toContain('t_merchant_1');
    expect(res.newOwnedIds).toContain('t_unrelated');
    expect(res.newOwnedIds).not.toContain('t_bar_1');
    expect(res.newOwnedIds).not.toContain('t_bar_2');
    expect(res.consumedIds).toEqual(['t_bar_1', 't_bar_2']);
  });
});
