import { ThresholdEvaluator, ThresholdContext, SlotConditionMatrix } from './thresholdEvaluator';
import { ActionCategory } from './skillPipeline';

export interface SlotConfig {
  slotIndex: number;
  skillId: string;
  category: ActionCategory;
  costMp: number;
  gaugeCost: number;
  enabled: boolean;
  matrix: SlotConditionMatrix;
}

export interface GreedyEvaluationConstraints {
  remainingAg?: number;
  currentMp?: number;
}

export class SlotSequenceEvaluator {
  public static evaluateFirstAvailable(
    slots: SlotConfig[],
    actionCategory: ActionCategory,
    ctx: ThresholdContext,
    constraints?: GreedyEvaluationConstraints
  ): SlotConfig | null {
    const sorted = [...slots].sort((a, b) => a.slotIndex - b.slotIndex);
    for (const slot of sorted) {
      if (!slot.enabled || slot.category !== actionCategory) continue;
      if (constraints?.remainingAg !== undefined && slot.gaugeCost > constraints.remainingAg) continue;
      if (constraints?.currentMp !== undefined && slot.costMp > constraints.currentMp) continue;
      if (!ThresholdEvaluator.evaluateMatrix(slot.matrix, ctx)) continue;
      return slot;
    }
    return null;
  }
}
