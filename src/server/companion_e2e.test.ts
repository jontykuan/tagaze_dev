import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_ACTS } from '../data/storyActs';
import { SEEDED_FRIENDS } from '../data/friends';
import { isCompanionFriend, canDeleteFriend } from '../domain/social/companionManager';
import { injectCompanionToLobbySlot } from '../domain/social/companionSnapshotInjector';
import { reassignCompanionPosition } from '../domain/party/companionRoleManager';
import { isCompanionInvitable } from '../domain/social/companionJourneyGate';

describe('E2E Companion Party and Act 06 Smoke Test', () => {
  it('walks through Act 06 encounter, companion invite, role reassignment, and journey gate', () => {
    // 1. Verify Act 06 narrative node exists and connects from Act 05
    const act05 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_05');
    const act06 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_06');
    expect(act05).toBeDefined();
    expect(act06).toBeDefined();
    expect(act06?.nodes.length).toBeGreaterThanOrEqual(6);

    // 2. Verify 4 story companions exist in master friends with COMPANION flag
    const companions = SEEDED_FRIENDS.filter(isCompanionFriend);
    expect(companions.length).toBe(4);
    for (const comp of companions) {
      expect(canDeleteFriend(comp)).toBe(false);
      expect(comp.id).toMatch(/^CH00000000000000010[1-4]$/);
    }

    // 3. Invite companions into party lobby with instant accept
    const [bobo, andam, pafuladi] = companions;
    const slotBobo = injectCompanionToLobbySlot(bobo, 'vanguard', 'hero_1');
    const slotAndam = injectCompanionToLobbySlot(andam, 'guerrilla', 'hero_1');
    const slotPafuladi = injectCompanionToLobbySlot(pafuladi, 'aider', 'hero_1');

    expect(slotBobo.status).toBe('accepted');
    expect(slotAndam.status).toBe('accepted');
    expect(slotPafuladi.status).toBe('accepted');

    // 4. Leader reassigns Bobo from vanguard to guerrilla
    const reassignedBobo = reassignCompanionPosition(slotBobo, 'guerrilla');
    expect(reassignedBobo.position).toBe('guerrilla');
    expect(reassignedBobo.characterId).toBe(bobo.id);

    // 5. Verify journey gate locks group commissions when on_journey
    expect(isCompanionInvitable(bobo, 'group', false)).toBe(true);
    expect(isCompanionInvitable(bobo, 'group', true)).toBe(false);
    expect(isCompanionInvitable(bobo, 'story', true)).toBe(true);
  });
});
