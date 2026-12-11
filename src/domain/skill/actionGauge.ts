import type { Attributes } from '../character/types';

export interface ActionGaugeCalculationParams {
  baseCost: number;
  attributes: Attributes;
  level: number;
  currentGauge: number;
  maxGauge: number;
  fatigueStacks?: number;
  rng?: () => number;
}

export interface ActionGaugeCostResult {
  effectiveCost: number;
  isLucky: boolean;
  lukDiscountRate: number;
  isOverflown: boolean;
  addedFatigueStacks: number;
}

export class ActionGaugeEngine {
  public static calculateMaxGauge(agi: number, vit: number, level: number): number {
    return Math.floor(100 + agi * 2.0 + vit * 1.5 + level * 1.0);
  }

  public static calculateCost(params: ActionGaugeCalculationParams): ActionGaugeCostResult {
    const { baseCost, attributes, currentGauge, maxGauge, fatigueStacks = 0, rng = Math.random } = params;
    const { STR, AGI, VIT, INT, DEX, LUK, SPR } = attributes;

    const speedDiscount = AGI * 0.005 + DEX * 0.003 + INT * 0.002;
    const weightSurcharge = STR * 0.004 + VIT * 0.002;
    const netModifier = Math.max(0.5, Math.min(1.5, 1.0 - speedDiscount + weightSurcharge));

    const sprSurgeDiscount = currentGauge >= maxGauge * 0.5 ? (currentGauge / maxGauge) * (SPR * 0.003) : 0;

    const pLuck = LUK * 0.005;
    const isLucky = rng() < pLuck;
    const lukDiscountRate = Math.min(1.0, (LUK * LUK) / 10000);
    const luckyMultiplier = isLucky ? (1.0 - lukDiscountRate) : 1.0;

    const fatigueMultiplier = 1.0 + fatigueStacks * 0.005;

    const baseModified = baseCost * Math.max(0.1, netModifier - sprSurgeDiscount);
    const effectiveCost = Math.max(1, Math.floor(baseModified * luckyMultiplier * fatigueMultiplier));

    const isOverflown = (currentGauge + effectiveCost) > maxGauge;
    return {
      effectiveCost,
      isLucky,
      lukDiscountRate,
      isOverflown,
      addedFatigueStacks: isOverflown ? 1 : 0
    };
  }
}
