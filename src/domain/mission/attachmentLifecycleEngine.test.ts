import { describe, it, expect } from 'vitest';
import {
  ActiveAttachmentInstance,
  processAttachmentExpiryTick
} from './attachmentLifecycleEngine';

describe('Attachment Lifecycle Expiry and Decrement Engine (Ticket 01)', () => {
  it('decrements durationTicks of temporary attachments and purges expired ones', () => {
    const initial: ActiveAttachmentInstance[] = [
      { id: 'stun', durationTicks: 1, stacks: 1 },
      { id: 'poison', durationTicks: 2, stacks: 1 },
      { id: 'darkness', durationTicks: 0, stacks: 1 } // permanent until cleansed
    ];

    const result = processAttachmentExpiryTick(initial);

    // stun had 1, decremented to 0 -> purged
    // poison had 2, decremented to 1 -> kept
    // darkness had 0 (permanent), stays 0 -> kept
    expect(result.length).toBe(2);
    expect(result.find(a => a.id === 'stun')).toBeUndefined();
    expect(result.find(a => a.id === 'poison')?.durationTicks).toBe(1);
    expect(result.find(a => a.id === 'darkness')?.durationTicks).toBe(0);
  });
});
