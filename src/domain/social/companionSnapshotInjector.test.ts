import { describe, it, expect } from 'vitest';
import { injectOfflineCompanion, injectCompanionToLobbySlot } from './companionSnapshotInjector';
import type { MasterFriend } from '../../data/friends';

describe('Slice 25: Offline Companion Snapshot Deep Cloner', () => {
  it('deep clones snapshot into commission party member with leader binding', () => {
    const snapshot = {
      id: 'char_friend_1',
      name: '蕾米',
      stats: { maxHp: 150, atk: 30 },
      equippedItems: ['robe_01'],
      equippedSkills: ['SK30201']
    };

    const companion = injectOfflineCompanion(snapshot, 'leader_hero', 'support');

    expect(companion.characterId).toBe('char_friend_1');
    expect(companion.name).toBe('蕾米');
    expect(companion.position).toBe('support');
    expect(companion.isOfflineCompanion).toBe(true);
    expect(companion.boundLeaderId).toBe('leader_hero');

    // Mutate companion
    companion.stats.maxHp = 50;
    companion.equippedSkills.push('skill_nova');

    // Ensure snapshot is untainted
    expect(snapshot.stats.maxHp).toBe(150);
    expect(snapshot.equippedSkills).toEqual(['SK30201']);
  });

  it('injects companion into lobby slot with accepted status and zero latency', () => {
    const companionFriend: MasterFriend = {
      id: 'CH000000000000000101',
      name: '波波米勒',
      race: '侏儒',
      origin: '平民',
      role: '代打前鋒',
      level: 5,
      preferredPositions: ['vanguard'],
      stats: { str: 10, dex: 16, int: 8, vit: 18, spr: 8, luk: 15 },
      equippedSkills: ['SK10101'],
      bondLevel: 1,
      bondExp: 0,
      greeting: 'hi',
      avatarInitials: '波',
      friendType: 'COMPANION'
    };

    const slot = injectCompanionToLobbySlot(companionFriend, 'vanguard', 'leader_1');
    expect(slot.characterId).toBe('CH000000000000000101');
    expect(slot.status).toBe('accepted');
    expect(slot.isCompanion).toBe(true);
    expect(slot.position).toBe('vanguard');
  });
});
