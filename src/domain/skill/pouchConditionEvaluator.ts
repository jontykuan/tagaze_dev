import { ThresholdEvaluator, ThresholdContext, SlotConditionMatrix } from './thresholdEvaluator';

export interface PouchSlotConfig {
  slotIndex: number;
  itemId: string;
  quantity: number;
  matrix: SlotConditionMatrix;
}

export interface PouchConsumptionResult {
  consumedSlotIndex: number | null;
  consumedItemId: string | null;
  updatedSlots: PouchSlotConfig[];
}

export class PouchConditionEvaluator {
  public static evaluateAndConsume(slots: PouchSlotConfig[], ctx: ThresholdContext): PouchConsumptionResult {
    const updated = slots.map(s => ({ ...s }));
    for (const slot of updated) {
      if (slot.quantity > 0 && ThresholdEvaluator.evaluateMatrix(slot.matrix, ctx)) {
        slot.quantity -= 1;
        return {
          consumedSlotIndex: slot.slotIndex,
          consumedItemId: slot.itemId,
          updatedSlots: updated
        };
      }
    }
    return { consumedSlotIndex: null, consumedItemId: null, updatedSlots: updated };
  }
}
