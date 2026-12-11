export interface AgModifierOptions {
  readonly freezeActive?: boolean;
  readonly castIndexInTick?: number;
  readonly confusionStacks?: number;
  readonly confusionRoll?: number; // Normalized -1.0 to 1.0
}

export function calculateModifiedAgCost(baseCost: number, options: AgModifierOptions): number {
  let rate = 0;
  if (options.freezeActive) {
    rate += 0.03 * (1 + (options.castIndexInTick ?? 0));
  }
  if (options.confusionStacks && options.confusionStacks > 0) {
    const roll = Math.max(-1, Math.min(1, options.confusionRoll ?? 0));
    rate += roll * options.confusionStacks * 0.05;
  }
  return Math.max(1, Math.round(baseCost * (1 + rate)));
}
