import type { SkillHealEffect, SkillShieldEffect, SkillCleanseAttachmentEffect } from '../../data/skills';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';
import { MASTER_ATTACHMENTS } from '../../data/attachments';

const DEBUFF_IDS = new Set(MASTER_ATTACHMENTS.filter(a => a.polarity === 'debuff').flatMap(a => [a.id, ...(a.slug ? [a.slug] : [])]));

export function executeSkillHeal(effect: SkillHealEffect, stats: { INT?: number; SPR?: number }): number {
  return Math.round(((stats[effect.scaling.primaryStat] || 0) * effect.scaling.multiplier) + (effect.scaling.baseValue || 0));
}

export function executeSkillShield(effect: SkillShieldEffect, stats: Record<string, number>): number {
  return Math.round((effect.shieldAmount.fixedValue || 0) + ((effect.shieldAmount.primaryStat ? stats[effect.shieldAmount.primaryStat] || 0 : 0) * (effect.shieldAmount.multiplier || 0)));
}

export function executeSkillCleanse(effect: SkillCleanseAttachmentEffect, current: readonly ActiveAttachmentInstance[]) {
  const isTarget = (a: ActiveAttachmentInstance) => effect.cleanseMode === 'random_negative' || effect.polarity === 'debuff'
    ? DEBUFF_IDS.has(a.id) : (effect.attachmentIds ? effect.attachmentIds.includes(a.id) : false);
  const candidates = current.filter(isTarget), removed = candidates.slice(0, effect.maxCount);
  const removedIds = new Set(removed.map(r => r.id));
  return { removed, remaining: current.filter(a => !removedIds.has(a.id)) };
}
