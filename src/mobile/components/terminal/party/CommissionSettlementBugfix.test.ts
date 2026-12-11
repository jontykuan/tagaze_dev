import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../../store/terminalStore';

describe('Commission Settlement & EventLock Auto-Advancement Bugfixes', () => {
  beforeEach(() => {
    terminalStore.reset();
  });

  it('1. confirmCommissionSettlement properly ends commission, disbands party, deposits rewards, removes commission, and satisfies mission event lock', () => {
    terminalStore.character.silver = 100;
    terminalStore.character.unallocatedExp = 50;
    (terminalStore.character as any).reputation = 10;
    terminalStore.completedMissionsCount = 0;

    terminalStore.startCommission('CM40001');
    expect(terminalStore.partyState).toBe('active');
    expect(terminalStore.commissionSession).not.toBeNull();
    expect(terminalStore.availableCommissions.some(c => c.id === 'CM40001')).toBe(true);

    terminalStore.accelerateCommissionWithCrystal('concentrated');
    expect(terminalStore.partyState).toBe('settlement');
    expect(terminalStore.commissionSessionSettlement).not.toBeNull();

    const expectedSilver = terminalStore.commissionSessionSettlement!.rewardSilver;
    const expectedExp = terminalStore.commissionSessionSettlement!.rewardExp;
    const expectedRep = terminalStore.commissionSessionSettlement!.rewardReputation;

    terminalStore.confirmCommissionSettlement();

    // 1. Commission ended & party disbanded
    expect(terminalStore.partyState).toBe('none');
    expect(terminalStore.commissionSession).toBeNull();
    expect(terminalStore.commissionSessionSettlement).toBeNull();
    expect(terminalStore.partyRole).toBeNull();
    expect(terminalStore.currentPartyId).toBeNull();
    expect(terminalStore.invitedFriends.length).toBe(0);

    // 2. Rewards received
    expect(terminalStore.character.silver).toBe(100 + expectedSilver);
    expect(terminalStore.character.unallocatedExp).toBe(50 + expectedExp);
    expect((terminalStore.character as any).reputation).toBe(10 + expectedRep);

    // 3. Commission removed from available list & marked completed
    expect(terminalStore.availableCommissions.some(c => c.id === 'CM40001')).toBe(false);
    expect(terminalStore.completedCommissionIds).toContain('CM40001');

    // 4. Mission event lock satisfied
    expect(terminalStore.completedMissionsCount).toBe(1);
    const ctx = terminalStore.getBlackboardContext();
    expect(ctx.completedMissionsCount).toBe(1);
  });

  it('2. When an eventLock is fulfilled, story automatically transitions to the next dialogue card / act', () => {
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4);
    expect(terminalStore.currentStoryActId).toBe('act_10000_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(4);

    terminalStore.interactWithFacilityNpc('tavern', 'totoro');

    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
    expect(terminalStore.completedActs).toContain('act_10000_01');
  });

  it('3. In intermediate node event lock (like equip gear in act_03), equipping gear advances to next node', () => {
    terminalStore.setCurrentStoryActId('act_10000_03');
    terminalStore.setStoryNodeIndex(2);

    terminalStore.grantNarrativeItems(['WP01001', 'AR04001']);
    const dagger = terminalStore.inventory.find(i => i.itemId === 'WP01001')!;
    const robe = terminalStore.inventory.find(i => i.itemId === 'AR04001')!;

    terminalStore.equipGear(dagger.id, 'mainHand');
    terminalStore.equipGear(robe.id, 'bodyArmor');

    expect(terminalStore.currentStoryNodeIndex).toBe(3);
  });
});
