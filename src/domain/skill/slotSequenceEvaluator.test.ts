import { describe, it, expect } from 'vitest';
import { SlotSequenceEvaluator, SlotConfig } from './slotSequenceEvaluator';
import { ThresholdContext } from './thresholdEvaluator';

describe('SlotSequenceEvaluator (Slice 4 - Slots 1-4 Sequential Micro-Step Dispatcher)', () => {
  const ctx: ThresholdContext = {
    hpPct: 40,
    mpPct: 50,
    enemyCount: 2
  };

  it('selects slot 1 when slot 1 condition passes and stops evaluating subsequent slots', () => {
    const slots: SlotConfig[] = [
      {
        slotIndex: 1,
        skillId: 'sk_strike',
        category: 'counter',
        costMp: 10,
        gaugeCost: 20,
        enabled: true,
        matrix: { conditions: [{ metric: 'HP_PCT', op: '<=', value: 50 }] }
      },
      {
        slotIndex: 2,
        skillId: 'sk_cleave',
        category: 'counter',
        costMp: 15,
        gaugeCost: 25,
        enabled: true,
        matrix: { conditions: [{ metric: 'ENEMY_COUNT', op: '>=', value: 1 }] }
      }
    ];

    const result = SlotSequenceEvaluator.evaluateFirstAvailable(slots, 'counter', ctx);
    expect(result).toBeDefined();
    expect(result?.slotIndex).toBe(1);
    expect(result?.skillId).toBe('sk_strike');
  });

  it('skips disabled slot or slot failing conditions to pick next valid slot', () => {
    const slots: SlotConfig[] = [
      {
        slotIndex: 1,
        skillId: 'sk_disabled',
        category: 'counter',
        costMp: 10,
        gaugeCost: 20,
        enabled: false,
        matrix: { conditions: [] }
      },
      {
        slotIndex: 2,
        skillId: 'sk_fallback',
        category: 'counter',
        costMp: 15,
        gaugeCost: 25,
        enabled: true,
        matrix: { conditions: [{ metric: 'ENEMY_COUNT', op: '>=', value: 1 }] }
      }
    ];

    const result = SlotSequenceEvaluator.evaluateFirstAvailable(slots, 'counter', ctx);
    expect(result?.slotIndex).toBe(2);
    expect(result?.skillId).toBe('sk_fallback');
  });

  it('strictly skips slots with insufficient remaining AG and returns null when all fail (Ticket 06 greedy & idle)', () => {
    const slots: SlotConfig[] = [
      {
        slotIndex: 1,
        skillId: 'sk_heavy',
        category: 'counter',
        costMp: 0,
        gaugeCost: 50,
        enabled: true,
        matrix: { conditions: [] }
      },
      {
        slotIndex: 2,
        skillId: 'sk_light',
        category: 'counter',
        costMp: 0,
        gaugeCost: 20,
        enabled: true,
        matrix: { conditions: [{ metric: 'HP_PCT', op: '<=', value: 20 }] } // 40 <= 20 is false
      }
    ];

    // Only 30 AG remaining: Slot 1 needs 50 (fails AG), Slot 2 needs 20 but fails condition -> return null (idle)
    const result = SlotSequenceEvaluator.evaluateFirstAvailable(slots, 'counter', ctx, { remainingAg: 30 });
    expect(result).toBeNull();

    // 60 AG remaining: Slot 1 passes AG and condition -> selected
    const result2 = SlotSequenceEvaluator.evaluateFirstAvailable(slots, 'counter', ctx, { remainingAg: 60 });
    expect(result2?.skillId).toBe('sk_heavy');
  });
});
