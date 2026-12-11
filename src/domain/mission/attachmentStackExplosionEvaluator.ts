import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';
import type { CanonicalAttachmentId } from '../../data/attachments';

export interface StackExplosionResult {
  readonly updatedAttachments: ActiveAttachmentInstance[];
  readonly explodedDebuffs: ActiveAttachmentInstance[];
  readonly explodedBuffs: ActiveAttachmentInstance[];
}

export function evaluateStackExplosions(attachments: readonly ActiveAttachmentInstance[]): StackExplosionResult {
  const updated: ActiveAttachmentInstance[] = [];
  const explodedDebuffs: ActiveAttachmentInstance[] = [];
  const explodedBuffs: ActiveAttachmentInstance[] = [];

  for (const a of attachments) {
    if (a.id === 'doom' && a.stacks >= 4) {
      explodedDebuffs.push({ id: 'vulnerable', durationTicks: 2, stacks: 1 });
    } else if (a.id === 'prayer' && a.stacks >= 7) {
      explodedBuffs.push({ id: 'bless', durationTicks: 2, stacks: 1 }, { id: 'haste', durationTicks: 2, stacks: 1 }, { id: 'focus', durationTicks: 2, stacks: 1 });
    } else {
      updated.push(a);
    }
  }
  return { updatedAttachments: [...updated, ...explodedDebuffs, ...explodedBuffs], explodedDebuffs, explodedBuffs };
}
