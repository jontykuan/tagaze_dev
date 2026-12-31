import type { MasterTalent } from './types';
import type { AttributeKey } from '../character/types';
import {
  calculateTalentCapacity,
  canActivateTalent,
  toggleTalentWithConstraints
} from './talentCapacityEngine';

export interface ToggleTalentInput {
  ownedTalentIds: readonly string[];
  activeTalentIds: readonly string[];
  talentId: string;
  enabled?: boolean;
  baseVit: number;
  baseSpr: number;
  talentsById: ReadonlyMap<string, MasterTalent>;
  autoSwap?: boolean;
}

export interface ToggleTalentResult {
  success: boolean;
  activeTalentIds: string[];
  maxTalentSlots: number;
  usedSlots: number;
  error?: 'TALENT_NOT_OWNED' | 'TALENT_CAPACITY_FULL' | 'EXCLUSIVE_GROUP_CONFLICT';
}

export function toggleTalent(activeIds: readonly string[], id: string): string[] {
  return activeIds.includes(id) ? activeIds.filter(x => x !== id) : [...activeIds, id];
}

export function toggleOwnedTalent(input: ToggleTalentInput): ToggleTalentResult {
  const maxTalentSlots = calculateTalentCapacity(input.baseVit, input.baseSpr);
  const currentActive = input.activeTalentIds
    .map((id) => input.talentsById.get(id))
    .filter((t): t is MasterTalent => Boolean(t));
  const usedSlots = currentActive.filter((t) => !t.isPassivePass).length;

  const candidate = input.talentsById.get(input.talentId);
  if (!candidate || !input.ownedTalentIds.includes(input.talentId)) {
    return {
      success: false,
      activeTalentIds: [...input.activeTalentIds],
      maxTalentSlots,
      usedSlots,
      error: 'TALENT_NOT_OWNED'
    };
  }

  const isCurrentlyActive = currentActive.some((t) => t.id === candidate.id);
  const wantEnabled = input.enabled !== undefined ? input.enabled : !isCurrentlyActive;

  if (!wantEnabled) {
    if (!isCurrentlyActive) {
      return { success: true, activeTalentIds: currentActive.map((t) => t.id), maxTalentSlots, usedSlots };
    }
    const offRes = toggleTalentWithConstraints(currentActive, candidate, maxTalentSlots);
    const nextUsed = offRes.activeTalents.filter((t) => !t.isPassivePass).length;
    return { success: true, activeTalentIds: offRes.activeTalents.map((t) => t.id), maxTalentSlots, usedSlots: nextUsed };
  }

  if (isCurrentlyActive) {
    return { success: true, activeTalentIds: currentActive.map((t) => t.id), maxTalentSlots, usedSlots };
  }

  let workingActive = currentActive;
  if (candidate.exclusiveGroup) {
    const hasConflict = workingActive.some((t) => t.exclusiveGroup === candidate.exclusiveGroup && t.id !== candidate.id);
    if (hasConflict) {
      if (input.autoSwap !== true) {
        return {
          success: false,
          activeTalentIds: currentActive.map((t) => t.id),
          maxTalentSlots,
          usedSlots,
          error: 'EXCLUSIVE_GROUP_CONFLICT'
        };
      }
      workingActive = workingActive.filter((t) => t.exclusiveGroup !== candidate.exclusiveGroup);
    }
  }

  const check = canActivateTalent(workingActive, candidate, maxTalentSlots);
  if (!check.allowed) {
    return {
      success: false,
      activeTalentIds: currentActive.map((t) => t.id),
      maxTalentSlots,
      usedSlots,
      error: check.reason === 'EXCLUSIVE_CONFLICT' ? 'EXCLUSIVE_GROUP_CONFLICT' : 'TALENT_CAPACITY_FULL'
    };
  }

  const onRes = toggleTalentWithConstraints(workingActive, candidate, maxTalentSlots);
  const nextUsed = onRes.activeTalents.filter((t) => !t.isPassivePass).length;
  return {
    success: onRes.success,
    activeTalentIds: onRes.activeTalents.map((t) => t.id),
    maxTalentSlots,
    usedSlots: nextUsed
  };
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
