import { describe, it, expect } from 'vitest';
import { isCompanionInvitable } from './companionJourneyGate';
import type { MasterFriend } from '../../data/friends';

describe('Companion Journey Departure State Gate', () => {
  const activeCompanion: MasterFriend = {
    id: 'CH000000000000000101',
    name: '波波米勒',
    race: '侏儒',
    origin: '平民',
    role: '代打前鋒',
    level: 5,
    preferredPositions: ['vanguard'],
    stats: { str: 10, dex: 16, int: 8, vit: 18, spr: 8, luk: 15 },
    equippedSkills: [],
    bondLevel: 1,
    bondExp: 0,
    greeting: 'hi',
    avatarInitials: '波',
    friendType: 'COMPANION',
    status: 'active'
  };

  const departedCompanion: MasterFriend = {
    ...activeCompanion,
    status: 'on_journey'
  };

  it('allows active companion for both group and story missions', () => {
    expect(isCompanionInvitable(activeCompanion, 'group', false)).toBe(true);
    expect(isCompanionInvitable(activeCompanion, 'story', false)).toBe(true);
  });

  it('blocks departed companion from group commissions', () => {
    expect(isCompanionInvitable(departedCompanion, 'group', false)).toBe(false);
    expect(isCompanionInvitable(activeCompanion, 'group', true)).toBe(false);
  });

  it('permits departed companion for story commissions via server shadow snapshot', () => {
    expect(isCompanionInvitable(departedCompanion, 'story', false)).toBe(true);
    expect(isCompanionInvitable(activeCompanion, 'story', true)).toBe(true);
  });
});
