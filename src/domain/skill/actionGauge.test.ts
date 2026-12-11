import { describe, it, expect } from 'vitest';
import { ActionGaugeEngine } from './actionGauge';
import type { Attributes } from '../character/types';

describe('ActionGaugeEngine (Dynamic Second-Order Attribute)', () => {
  const baseAttrs: Attributes = {
    STR: 10,
    AGI: 10,
    VIT: 10,
    INT: 10,
    DEX: 10,
    LUK: 10,
    SPR: 10
  };

  it('calculates maxActionGauge from AGI, VIT, and Level', () => {
    const max = ActionGaugeEngine.calculateMaxGauge(10, 10, 1);
    // 100 + 10*2 + 10*1.5 + 1*1 = 136
    expect(max).toBe(136);

    const higherMax = ActionGaugeEngine.calculateMaxGauge(20, 10, 5);
    // 100 + 20*2 + 10*1.5 + 5*1 = 160
    expect(higherMax).toBe(160);
    expect(higherMax).toBeGreaterThan(max);
  });

  it('applies speed discount (AGI, DEX, INT) and weight surcharge (STR, VIT)', () => {
    const highSpeedAttrs: Attributes = { ...baseAttrs, AGI: 30, DEX: 30, INT: 30, STR: 5, VIT: 5 };
    const highWeightAttrs: Attributes = { ...baseAttrs, STR: 30, VIT: 30, AGI: 5, DEX: 5, INT: 5 };

    const speedRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: highSpeedAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 150,
      rng: () => 1.0 // no lucky
    });

    const weightRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: highWeightAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 150,
      rng: () => 1.0 // no lucky
    });

    expect(speedRes.effectiveCost).toBeLessThan(weightRes.effectiveCost);
  });

  it('applies SPR discount when currentGauge is near or above 50% maxGauge', () => {
    const lowSprAttrs: Attributes = { ...baseAttrs, SPR: 2 };
    const highSprAttrs: Attributes = { ...baseAttrs, SPR: 50 };

    const lowSprRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: lowSprAttrs,
      level: 1,
      currentGauge: 120,
      maxGauge: 150,
      rng: () => 1.0
    });

    const highSprRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: highSprAttrs,
      level: 1,
      currentGauge: 120,
      maxGauge: 150,
      rng: () => 1.0
    });

    expect(highSprRes.effectiveCost).toBeLessThan(lowSprRes.effectiveCost);
  });

  it('triggers lucky discount with P=LUK*0.5% and discount rate LUK^2/10000', () => {
    const luckyAttrs: Attributes = { ...baseAttrs, LUK: 40 }; // P = 20%, discount = 1600/10000 = 16%

    // Trigger lucky: rng = 0.1 (< 0.2)
    const luckyRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: luckyAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 150,
      rng: () => 0.1
    });

    // Unlucky: rng = 0.5 (>= 0.2)
    const unluckyRes = ActionGaugeEngine.calculateCost({
      baseCost: 50,
      attributes: luckyAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 150,
      rng: () => 0.5
    });

    expect(luckyRes.isLucky).toBe(true);
    expect(luckyRes.lukDiscountRate).toBeCloseTo(0.16, 2);
    expect(unluckyRes.isLucky).toBe(false);
    expect(luckyRes.effectiveCost).toBeLessThan(unluckyRes.effectiveCost);
  });

  it('detects overflow and attaches 1 fatigue stack when exceeding maxActionGauge', () => {
    const res = ActionGaugeEngine.calculateCost({
      baseCost: 40,
      attributes: baseAttrs,
      level: 1,
      currentGauge: 120,
      maxGauge: 136,
      rng: () => 1.0
    });

    expect(res.isOverflown).toBe(true);
    expect(res.addedFatigueStacks).toBe(1);
  });

  it('increases cost when character has preexisting fatigue stacks', () => {
    const normal = ActionGaugeEngine.calculateCost({
      baseCost: 100,
      attributes: baseAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 200,
      fatigueStacks: 0,
      rng: () => 1.0
    });

    const fatigued = ActionGaugeEngine.calculateCost({
      baseCost: 100,
      attributes: baseAttrs,
      level: 1,
      currentGauge: 0,
      maxGauge: 200,
      fatigueStacks: 10, // +5% cost
      rng: () => 1.0
    });

    expect(fatigued.effectiveCost).toBeGreaterThan(normal.effectiveCost);
  });
});
