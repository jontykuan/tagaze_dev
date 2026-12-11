import { describe, it, expect } from 'vitest';
import { PouchConditionEvaluator, PouchSlotConfig } from './pouchConditionEvaluator';
import { ThresholdContext } from './thresholdEvaluator';

describe('PouchConditionEvaluator (Slice 5 - 2-Slot Consumable Pouch Evaluator)', () => {
  const ctx: ThresholdContext = {
    hpPct: 30,
    mpPct: 80
  };

  it('triggers item use and decrements quantity by 1 when conditions met in non-selected micro-step', () => {
    const pouchSlots: PouchSlotConfig[] = [
      {
        slotIndex: 1,
        itemId: 'MT21014',
        quantity: 3,
        matrix: { conditions: [{ metric: 'HP_PCT', op: '<=', value: 35 }] }
      },
      {
        slotIndex: 2,
        itemId: 'item_mana_potion',
        quantity: 2,
        matrix: { conditions: [{ metric: 'MP_PCT', op: '<=', value: 20 }] }
      }
    ];

    const result = PouchConditionEvaluator.evaluateAndConsume(pouchSlots, ctx);
    expect(result.consumedSlotIndex).toBe(1);
    expect(result.updatedSlots[0].quantity).toBe(2);
    expect(result.updatedSlots[1].quantity).toBe(2);
  });

  it('does nothing if conditions are not met or quantity is 0', () => {
    const pouchSlots: PouchSlotConfig[] = [
      {
        slotIndex: 1,
        itemId: 'MT21014',
        quantity: 0,
        matrix: { conditions: [{ metric: 'HP_PCT', op: '<=', value: 50 }] }
      }
    ];
    const result = PouchConditionEvaluator.evaluateAndConsume(pouchSlots, ctx);
    expect(result.consumedSlotIndex).toBeNull();
    expect(result.updatedSlots[0].quantity).toBe(0);
  });
});
