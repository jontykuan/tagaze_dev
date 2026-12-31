import type { Attributes, Character, DerivedStats } from '../character/types';
import type { MasterTalent } from './types';
import { calculateDerivedStats } from '../character/character';
import { calculateTalentAttributeBreakdown, type TalentAttributeBreakdown } from './talentAttributeConverter';

export function getUnlockedTalentIds(char: Partial<Character> | undefined): string[] {
  if (!char) return [];
  const fromFlags = (char.flags as Record<string, unknown> | undefined)?.unlockedTalents;
  if (Array.isArray(fromFlags)) return fromFlags.filter((id): id is string => typeof id === 'string');
  const top = (char as Record<string, unknown>).unlockedTalents;
  return Array.isArray(top) ? top.filter((id): id is string => typeof id === 'string') : [];
}

export function getActiveTalentIds(char: Partial<Character> | undefined): string[] {
  if (!char) return [];
  const fromFlags = (char.flags as Record<string, unknown> | undefined)?.activeTalentIds;
  if (Array.isArray(fromFlags)) return fromFlags.filter((id): id is string => typeof id === 'string');
  const top = (char as Record<string, unknown>).activeTalentIds;
  if (Array.isArray(top)) return top.filter((id): id is string => typeof id === 'string');
  return getUnlockedTalentIds(char);
}

export interface TalentPrerequisiteCheck {
  readonly requiredIds: string[];
  readonly requiredTier?: { tier: 1 | 2; minCount: number };
}

export function getTalentPrerequisiteCheck(
  talent: MasterTalent,
  talentsById: ReadonlyMap<string, MasterTalent>
): TalentPrerequisiteCheck {
  const reqs = new Set<string>();
  if (Array.isArray(talent.synthesizedFrom)) {
    for (const req of talent.synthesizedFrom) reqs.add(req);
  }
  if (typeof talent.legacyId === 'string') {
    const match = talent.legacyId.match(/^(.+)_([23])$/);
    if (match) {
      const prefix = match[1];
      const num = Number(match[2]);
      const prev =
        talentsById.get(`${prefix}_${num - 1}`) ??
        (num === 2 ? talentsById.get(prefix) : undefined);
      if (prev && prev.id !== talent.id) {
        reqs.add(prev.id);
      }
    }
    if (talent.legacyId.startsWith('t_spirit_') && talentsById.has('TL01027') && talent.id !== 'TL01027') {
      reqs.add('TL01027');
    }
  }
  if (talent.exclusiveGroup === 'halfling_facets' && talentsById.has('TL41008') && talent.id !== 'TL41008') {
    reqs.add('TL41008');
  }
  if (talent.exclusiveGroup === 'beast_kin_spirit' && talentsById.has('TL01027') && talent.id !== 'TL01027') {
    reqs.add('TL01027');
  }
  const requiredIds = [...reqs];
  const hasNonPassTierReq = (targetTier: 1 | 2) =>
    requiredIds.some((id) => {
      const t = talentsById.get(id);
      return Boolean(t && !t.isPassivePass && (t.tier ?? 1) === targetTier);
    });
  if (talent.tier === 2 && !hasNonPassTierReq(1)) {
    return { requiredIds, requiredTier: { tier: 1, minCount: 1 } };
  }
  if (talent.tier === 3 && !hasNonPassTierReq(2)) {
    return { requiredIds, requiredTier: { tier: 2, minCount: 1 } };
  }
  return { requiredIds };
}

export function getTalentPrerequisites(
  talent: MasterTalent,
  talentsById: ReadonlyMap<string, MasterTalent>
): string[] {
  return getTalentPrerequisiteCheck(talent, talentsById).requiredIds;
}

export function evaluateTalentPrerequisites(
  talent: MasterTalent,
  unlockedIds: readonly string[],
  talentsById: ReadonlyMap<string, MasterTalent>
): { met: boolean; missingIds: string[]; missingTier?: { tier: 1 | 2; required: number; current: number } } {
  const check = getTalentPrerequisiteCheck(talent, talentsById);
  const unlockedSet = new Set(unlockedIds);
  const missingIds = check.requiredIds.filter((req) => !unlockedSet.has(req));
  if (missingIds.length > 0) {
    return { met: false, missingIds };
  }
  if (check.requiredTier) {
    const count = unlockedIds
      .map((id) => talentsById.get(id))
      .filter((t) => t && !t.isPassivePass && (t.tier ?? 1) === check.requiredTier!.tier)
      .length;
    if (count < check.requiredTier.minCount) {
      return {
        met: false,
        missingIds: [],
        missingTier: { tier: check.requiredTier.tier, required: check.requiredTier.minCount, current: count }
      };
    }
  }
  return { met: true, missingIds: [] };
}

export function calculateEffectiveCharacterStats(
  char: Character,
  talentsById: ReadonlyMap<string, MasterTalent>
): {
  baseAttributes: Attributes;
  effectiveAttributes: Attributes;
  talentBreakdown: TalentAttributeBreakdown;
  combatStats: DerivedStats;
} {
  const activeSet = new Set(getActiveTalentIds(char));
  const ownedIds = getUnlockedTalentIds(char);
  const effectiveIds = new Set<string>(activeSet);
  for (const id of ownedIds) {
    if (talentsById.get(id)?.isPassivePass) {
      effectiveIds.add(id);
    }
  }
  const activeTalents = Array.from(effectiveIds)
    .map((id) => talentsById.get(id))
    .filter((t): t is MasterTalent => Boolean(t));
  const talentBreakdown = calculateTalentAttributeBreakdown(char.attributes, activeTalents);
  const effectiveAttributes = talentBreakdown.totalBeforeEquipmentAndSkills;
  const combatStats = calculateDerivedStats({ ...char, attributes: effectiveAttributes });
  return {
    baseAttributes: char.attributes,
    effectiveAttributes,
    talentBreakdown,
    combatStats
  };
}
