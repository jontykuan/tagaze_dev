import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS } from '../data/commissions';
import { SEEDED_FRIENDS } from '../data/friends';

describe('Slice 40: Seeds and Scheduler Center Deprecation', () => {
  it('commission lockedPositionsQuota contains no midfielder or center key', () => {
    const CANONICAL_POSITIONS = ['vanguard', 'guerrilla', 'aider', 'rearguard'];
    SEEDED_COMMISSIONS.forEach(comm => {
      if (comm.storyInjection?.lockedPositionsQuota) {
        const keys = Object.keys(comm.storyInjection.lockedPositionsQuota);
        expect(keys).not.toContain('midfielder');
        expect(keys).not.toContain('center');
        expect(keys).not.toContain('support');
        keys.forEach(k => expect(CANONICAL_POSITIONS).toContain(k));
      }
    });
  });

  it('SEEDED_FRIENDS preferredPositions contains only canonical 4 positions', () => {
    const CANONICAL_POSITIONS = ['vanguard', 'guerrilla', 'aider', 'rearguard'];
    SEEDED_FRIENDS.forEach(friend => {
      expect(friend.preferredPositions).not.toContain('center');
      expect(friend.preferredPositions).not.toContain('support');
      friend.preferredPositions.forEach(pos => expect(CANONICAL_POSITIONS).toContain(pos));
    });
  });
});
