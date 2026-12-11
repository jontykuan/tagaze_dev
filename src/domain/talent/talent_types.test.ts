import { describe, it, expect } from 'vitest';
import { validateTalentSchema } from './types';
import type { MasterTalent } from './types';

describe('Slice 53: Racial Talent Types & Schema', () => {
  it('validates a complete MasterTalent object with non-attribute counters and trade-offs', () => {
    const talent: MasterTalent = {
      id: 't_hum_bargain_1',
      race: 'human',
      name: '還價 I',
      description: '向 NPC 商店購買物品折讓 2%',
      unlock: {
        counters: { store_spending_silver: 3000 }
      },
      modifiers: {
        tradeDiscountRate: 0.02,
        penalty: 'none'
      },
      synthesizedFrom: ['t_sub_1', 't_sub_2']
    };

    expect(validateTalentSchema(talent)).toBe(true);
  });
});
