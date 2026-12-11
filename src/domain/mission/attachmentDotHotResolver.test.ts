import { describe, it, expect } from 'vitest';
import {
  resolveAttachmentDotHot,
  DotHotResolutionResult
} from './attachmentDotHotResolver';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';

describe('Attachment DOT and HOT Periodic Resolver (Ticket 02)', () => {
  it('calculates periodic damage and recovery accurately', () => {
    const attachments: ActiveAttachmentInstance[] = [
      { id: 'poison', durationTicks: 2, stacks: 1 },
      { id: 'bleed', durationTicks: 2, stacks: 2 },
      { id: 'regen', durationTicks: 2, stacks: 1 },
      { id: 'meditation', durationTicks: 2, stacks: 1 }
    ];

    const maxHp = 200;
    const result: DotHotResolutionResult = resolveAttachmentDotHot(attachments, maxHp);

    // poison: 5% of 200 = 10 dmg
    // bleed: 10 * 2 = 20 dmg
    // total dot = 30 dmg -> hpDelta: -30 + regen(20) = -10
    // regen: 10% of 200 = 20 hp
    // meditation: +15 mp
    expect(result.dotDamage).toBe(30);
    expect(result.hotHeal).toBe(20);
    expect(result.netHpDelta).toBe(-10);
    expect(result.mpDelta).toBe(15);
  });
});
