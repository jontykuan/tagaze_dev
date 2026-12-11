import type { MasterTalent, TalentModifier } from './types';
import type { AttributeKey } from '../character/types';

export function toggleTalent(activeIds: readonly string[], id: string): string[] {
  return activeIds.includes(id) ? activeIds.filter(x => x !== id) : [...activeIds, id];
}

export function aggregateTalentModifiers(talents: readonly MasterTalent[]): { attributes: Record<AttributeKey, number>; agCostReduction: number; tradeDiscountRate: number } {
  const attrs: Record<AttributeKey, number> = { STR: 0, AGI: 0, VIT: 0, INT: 0, DEX: 0, LUK: 0, SPR: 0 };
  let agCostReduction = 0;
  let tradeDiscountRate = 0;
  for (const t of talents) {
    if (t.modifiers.attributes) {
      for (const [k, v] of Object.entries(t.modifiers.attributes)) attrs[k as AttributeKey] += v || 0;
    }
    agCostReduction += t.modifiers.agCostReduction || 0;
    tradeDiscountRate += t.modifiers.tradeDiscountRate || 0;
  }
  return { attributes: attrs, agCostReduction, tradeDiscountRate };
}
