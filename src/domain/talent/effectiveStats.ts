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

export function getTalentPrerequisites(
  talent: MasterTalent,
  talentsById: ReadonlyMap<string, MasterTalent>
): string[] {
  const reqs = new Set<string>();
  if (Array.isArray(talent.synthesizedFrom)) {
    for (const req of talent.synthesizedFrom) reqs.add(req);
  }
  if (typeof talent.legacyId === 'string') {
    const match = talent.legacyId.match(/^(.+)_([23])$/);
    if (match) {
      const prevLegacy = `${match[1]}_${Number(match[2]) - 1}`;
      const prev = talentsById.get(prevLegacy);
      if (prev && prev.id !== talent.id) {
        reqs.add(prev.id);
      }
    }
  }
  return [...reqs];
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
  const activeTalents = getUnlockedTalentIds(char)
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
