import type { SkillApplyAttachmentEffect, SkillDisposeTokenEffect, TokenEntityCategory } from '../../data/skills';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';
import type { CanonicalContributions } from './contributionEvaluator';

export function executeSkillApplyAttachment(effect: SkillApplyAttachmentEffect, current: readonly ActiveAttachmentInstance[], roll = 0): ActiveAttachmentInstance[] {
  if (effect.chancePermille && roll >= effect.chancePermille) return [...current];
  const idx = current.findIndex(a => a.id === effect.attachmentId);
  if (idx < 0) return [...current, { id: effect.attachmentId, durationTicks: effect.durationTicks, stacks: effect.stacks || 1 }];
  return current.map((a, i) => i === idx ? { ...a, durationTicks: Math.max(a.durationTicks, effect.durationTicks), stacks: a.stacks + (effect.stacks || 1) } : a);
}

export function executeSkillDisposeToken(effect: SkillDisposeTokenEffect, pool: Record<TokenEntityCategory, number>) {
  const next = { ...pool }; let needed = effect.disposalCount, disposedTotal = 0;
  for (const cat of effect.targetCategories) {
    const take = Math.min(next[cat] || 0, needed);
    next[cat] -= take; needed -= take; disposedTotal += take;
    if (needed <= 0) break;
  }
  return { disposedTotal, remainingPool: next, bonusContributions: effect.bonusContributions, dropRateBonusPermille: effect.dropRateBonusPermille || 0 };
}
