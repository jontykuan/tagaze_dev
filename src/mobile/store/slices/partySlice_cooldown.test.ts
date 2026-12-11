import { describe, it, expect, vi } from 'vitest';
import { PartySlice } from './partySlice';

describe('PartySlice Rest Cooldown Gauntlet', () => {
  it('triggers cooldown on defeat, blocks dispatch, and clears cooldown', () => {
    const notifyFn = vi.fn();
    const logSystemEventFn = vi.fn();
    const party = new PartySlice(notifyFn, logSystemEventFn);

    expect(party.isResting()).toBe(false);
    expect(party.getRemainingRestMinutes()).toBe(0);

    // Simulate failed mission settlement
    party.commissionSessionSettlement = {
      success: false,
      totalTicks: 3,
      tickStates: [],
      finalLogs: [],
      rewardSilver: 100,
      rewardReputation: 0,
      rewardExp: 20,
      gatheredItems: [],
      contributionRanking: [], logEvents: []
    };

    party.confirmSettlement(vi.fn());

    expect(party.isResting()).toBe(true);
    expect(party.getRemainingRestMinutes()).toBeGreaterThan(0);

    // Starting commission while resting should be blocked
    const character = { id: 'c1', name: '冒險者', level: 1 } as any;
    party.startCommission({ id: 'CM40001', title: '測試委託' } as any, character, [], {}, 'vanguard');
    expect(party.commissionSession).toBeNull();
    expect(logSystemEventFn).toHaveBeenCalledWith(
      expect.stringContaining('休養中'),
      'party'
    );

    // Clear cooldown
    party.clearRestCooldown();
    expect(party.isResting()).toBe(false);
    expect(party.getRemainingRestMinutes()).toBe(0);
  });
});
