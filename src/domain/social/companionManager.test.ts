import { describe, it, expect } from 'vitest';
import { isCompanionFriend, canDeleteFriend, calculateEffectiveFriendCount } from './companionManager';
import type { MasterFriend } from '../../data/friends';

describe('Companion Social Filter and Delete Guard', () => {
  const companionFriend: MasterFriend = {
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
    friendType: 'COMPANION'
  };

  const regularFriend: MasterFriend = {
    id: 'CH178954909745700099',
    name: '冒險同好',
    race: '純血人類',
    origin: '流浪傭兵',
    role: '狂劍士',
    level: 6,
    preferredPositions: ['vanguard'],
    stats: { str: 18, dex: 14, int: 8, vit: 16, spr: 10, luk: 12 },
    equippedSkills: [],
    bondLevel: 3,
    bondExp: 50,
    greeting: 'hi',
    avatarInitials: '冒',
    friendType: 'MOCK_PLAYER'
  };

  it('identifies companion friends correctly', () => {
    expect(isCompanionFriend(companionFriend)).toBe(true);
    expect(isCompanionFriend(regularFriend)).toBe(false);
  });

  it('strictly blocks deletion of companion friends', () => {
    expect(canDeleteFriend(companionFriend)).toBe(false);
    expect(canDeleteFriend(regularFriend)).toBe(true);
  });

  it('excludes companions from effective quota calculation', () => {
    const list = [companionFriend, regularFriend];
    expect(calculateEffectiveFriendCount(list)).toBe(1);
  });
});
