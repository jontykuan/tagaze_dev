import { describe, it, expect } from 'vitest';
import {
  evaluateStackExplosions,
  StackExplosionResult
} from './attachmentStackExplosionEvaluator';
import type { ActiveAttachmentInstance } from './attachmentLifecycleEngine';

describe('Attachment Stack Explosion Evaluator (Ticket 03)', () => {
  it('explodes doom at 4 stacks and transforms into a random debuff', () => {
    const attachments: ActiveAttachmentInstance[] = [
      { id: 'doom', durationTicks: 0, stacks: 4 }
    ];

    const result: StackExplosionResult = evaluateStackExplosions(attachments);
    expect(result.updatedAttachments.find(a => a.id === 'doom')).toBeUndefined();
    expect(result.explodedDebuffs.length).toBe(1);
    expect(['vulnerable', 'darkness', 'curse', 'slow']).toContain(result.explodedDebuffs[0].id);
  });

  it('explodes prayer at 7 stacks and transforms into 3 buffs', () => {
    const attachments: ActiveAttachmentInstance[] = [
      { id: 'prayer', durationTicks: 0, stacks: 7 }
    ];

    const result: StackExplosionResult = evaluateStackExplosions(attachments);
    expect(result.updatedAttachments.find(a => a.id === 'prayer')).toBeUndefined();
    expect(result.explodedBuffs.length).toBe(3);
  });
});
