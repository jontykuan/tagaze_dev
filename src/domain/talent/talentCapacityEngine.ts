import type { MasterTalent } from './types';

export function calculateTalentCapacity(baseVit: number, baseSpr: number): number {
  return 5 + Math.floor((baseVit + baseSpr) / 4);
}

export function canActivateTalent(
  activeTalents: readonly MasterTalent[],
  candidate: MasterTalent,
  maxSlots: number
): { allowed: boolean; reason?: 'CAPACITY_EXCEEDED' | 'EXCLUSIVE_CONFLICT' } {
  if (candidate.exclusiveGroup) {
    const hasConflict = activeTalents.some(t => t.exclusiveGroup === candidate.exclusiveGroup && t.id !== candidate.id);
    if (hasConflict) {
      return { allowed: false, reason: 'EXCLUSIVE_CONFLICT' };
    }
  }

  if (candidate.isPassivePass) {
    return { allowed: true };
  }

  const occupiedSlots = activeTalents.filter(t => !t.isPassivePass).length;
  if (occupiedSlots >= maxSlots) {
    return { allowed: false, reason: 'CAPACITY_EXCEEDED' };
  }

  return { allowed: true };
}

export function toggleTalentWithConstraints(
  activeTalents: readonly MasterTalent[],
  candidate: MasterTalent,
  maxSlots: number
): { activeTalents: MasterTalent[]; success: boolean; reason?: string } {
  const isAlreadyActive = activeTalents.some(t => t.id === candidate.id);
  if (isAlreadyActive) {
    return {
      activeTalents: activeTalents.filter(t => t.id !== candidate.id),
      success: true
    };
  }

  const check = canActivateTalent(activeTalents, candidate, maxSlots);
  if (!check.allowed) {
    return { activeTalents: [...activeTalents], success: false, reason: check.reason };
  }

  return {
    activeTalents: [...activeTalents, candidate],
    success: true
  };
}

export function calculateLiberatedExtraSkillSlots(
  liberatedTalentIds: readonly string[],
  allTalents: readonly MasterTalent[]
): number {
  return liberatedTalentIds.reduce((acc, id) => {
    const t = allTalents.find(item => item.id === id || (item as any).legacyId === id);
    const bonus = (t as any)?.modifiers?.extraSkillSlots || (t as any)?.extraSkillSlots || 0;
    return acc + (typeof bonus === 'number' && bonus > 0 ? bonus : 0);
  }, 0);
}
