import type { CanonicalAttachmentId } from '../../data/attachments';

export interface ActiveAttachmentInstance {
  readonly id: CanonicalAttachmentId;
  readonly durationTicks: number; // 0 = permanent until cleansed/triggered
  readonly stacks: number;
}

export function processAttachmentExpiryTick(
  attachments: readonly ActiveAttachmentInstance[]
): ActiveAttachmentInstance[] {
  return attachments
    .filter(att => att.durationTicks === 0 || att.durationTicks > 1)
    .map(att => att.durationTicks > 1 ? { ...att, durationTicks: att.durationTicks - 1 } : att);
}
