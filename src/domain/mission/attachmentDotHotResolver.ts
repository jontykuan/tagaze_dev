import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';

export interface DotHotResolutionResult {
  readonly dotDamage: number;
  readonly hotHeal: number;
  readonly netHpDelta: number;
  readonly mpDelta: number;
}

export function resolveAttachmentDotHot(
  attachments: readonly ActiveAttachmentInstance[],
  maxHp: number
): DotHotResolutionResult {
  let dotDamage = 0, hotHeal = 0, mpDelta = 0;
  for (const a of attachments) {
    if (a.id === 'poison') dotDamage += Math.max(1, Math.floor(maxHp * 0.05)) * a.stacks;
    if (a.id === 'bleed') dotDamage += 10 * a.stacks;
    if (a.id === 'burn') dotDamage += 15 * a.stacks;
    if (a.id === 'regen') hotHeal += Math.max(1, Math.floor(maxHp * 0.10)) * a.stacks;
    if (a.id === 'meditation') mpDelta += 15 * a.stacks;
  }
  return { dotDamage, hotHeal, netHpDelta: hotHeal - dotDamage, mpDelta };
}
