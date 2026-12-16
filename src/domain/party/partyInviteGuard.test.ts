import { describe, expect, it } from 'vitest';
import { canSendPartyInvite } from './partyInviteGuard';
import type { PartyInvite } from '../mission/types';

describe('canSendPartyInvite', () => {
  const baseInvite: PartyInvite = {
    partyId: 'p1',
    inviterId: 'c1',
    inviteeId: 'c2',
    createdAt: new Date(1000).toISOString(),
  };

  it('blocks invite within cooldown and returns retryAfterMs', () => {
    const result = canSendPartyInvite([baseInvite], 'c1', 'c2', 30000, 60000);
    expect(result).toEqual({
      allowed: false,
      code: 'INVITE_COOLDOWN',
      retryAfterMs: 31000,
    });
  });

  it('allows invite at exact cooldown boundary (kills < to <= mutant)', () => {
    const result = canSendPartyInvite([baseInvite], 'c1', 'c2', 61000, 60000);
    expect(result).toEqual({ allowed: true });
  });

  it('allows invite after cooldown expires', () => {
    const result = canSendPartyInvite([baseInvite], 'c1', 'c2', 61001, 60000);
    expect(result).toEqual({ allowed: true });
  });

  it('uses default 60000ms cooldown and ignores non-matching pairs', () => {
    expect(canSendPartyInvite([baseInvite], 'c1', 'c2', 30000).allowed).toBe(false);
    expect(canSendPartyInvite([baseInvite], 'c1', 'c3', 30000).allowed).toBe(true);
    expect(canSendPartyInvite([baseInvite], 'c3', 'c2', 30000).allowed).toBe(true);
  });
});
