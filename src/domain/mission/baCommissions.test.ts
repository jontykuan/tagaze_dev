import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { calculateCommissionSettlement } from './commissionSettlement';
import { executeMcpTool } from '../../server/mcp/executor';
import { claimMuseToken } from '../../server/mcp/identity';
import { hashPassword } from '../../server/utils/cryptoAuth';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from '../../server/mcp/testUtils';

describe('2-4 B/A-rank Commissions (unlock gating, affordances pagination, and settlement gradient)', () => {
  it('defines B and A rank commissions gated by act_20000_05 and applies steeper B/A settlement gradients', () => {
    const bComms = SEEDED_COMMISSIONS.filter((c) => c.rank === 'B');
    const aComms = SEEDED_COMMISSIONS.filter((c) => c.rank === 'A');
    expect(bComms.length).toBeGreaterThanOrEqual(4);
    expect(aComms.length).toBeGreaterThanOrEqual(2);
    for (const c of [...bComms, ...aComms]) {
      expect(c.requiredAct).toMatch(/^act_[2345]0000_\d+$/);
      expect((c.minMembers ?? 0)).toBeGreaterThanOrEqual(3);
    }

    const baseInput = {
      baseSilver: 3000,
      baseExp: 1500,
      partySize: 4,
      memberRoles: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { might: 6, vigilance: 4, mercy: 3, endurance: 3 }
    };
    const resC = calculateCommissionSettlement({ ...baseInput, rank: 'C' });
    const resB = calculateCommissionSettlement({ ...baseInput, rank: 'B' });
    const resA = calculateCommissionSettlement({ ...baseInput, rank: 'A' });
    expect(resA.partyMultiplier).toBeGreaterThan(resB.partyMultiplier);
    expect(resB.partyMultiplier).toBeGreaterThan(resC.partyMultiplier);

    // Single-role penalty is steeper on B/A than C
    const soloB = calculateCommissionSettlement({ ...baseInput, rank: 'B', partySize: 1, memberRoles: ['vanguard'] });
    const soloA = calculateCommissionSettlement({ ...baseInput, rank: 'A', partySize: 1, memberRoles: ['vanguard'] });
    expect(soloA.partyMultiplier).toBeLessThan(soloB.partyMultiplier);
    expect(soloB.partyMultiplier).toBeLessThan(0.65);
  });

  it('hides locked B/A commissions in affordances and blocks dispatch until act_20000_05 is completed', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('ba@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, 'MUSE_BA_KEY', ['MUSE_BA_KEY']);
    const created = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '高階旅人', race: 'human', gender: 'male' },
        { role: 'muse', museId },
        deps
      )
    );
    const charId = created.character.id as string;
    const caller = { role: 'muse' as const, museId, characterId: charId };

    // Before act_20000_05: B and A rank filter returns 0 commissions
    const affLockedB = parseResult(
      await executeMcpTool('game_get_affordances', { commissionRank: 'B' }, caller, deps)
    );
    expect(affLockedB.availableCommissions).toHaveLength(0);

    const affLockedA = parseResult(
      await executeMcpTool('game_get_affordances', { commissionRank: 'A' }, caller, deps)
    );
    expect(affLockedA.availableCommissions).toHaveLength(0);

    // Dispatching CM40501 before unlocking act_20000_05 returns COMMISSION_LOCKED
    const partyRes = parseResult(
      await executeMcpTool(
        'game_form_party',
        { destination: 'CM40501', commissionId: 'CM40501', leaderPosition: 'vanguard' },
        caller,
        deps
      )
    );
    const partyId = partyRes.party.id as string;
    const dispatchLocked = parseResult(
      await executeMcpTool('game_dispatch_mission', { partyId, commissionId: 'CM40501' }, caller, deps)
    );
    expect(dispatchLocked.error).toBe('COMMISSION_LOCKED');

    // After completing act_20000_05: B and A commissions appear in affordances
    await store.markActCompleted(charId, 'act_20000_05');
    const affUnlockedB = parseResult(
      await executeMcpTool('game_get_affordances', { commissionRank: 'B' }, caller, deps)
    );
    expect(affUnlockedB.availableCommissions.length).toBeGreaterThanOrEqual(4);
    expect(affUnlockedB.availableCommissions.some((c: any) => c.commissionId === 'CM40501')).toBe(true);

    const affUnlockedA = parseResult(
      await executeMcpTool('game_get_affordances', { commissionRank: 'A' }, caller, deps)
    );
    expect(affUnlockedA.availableCommissions.length).toBeGreaterThanOrEqual(2);
    expect(affUnlockedA.availableCommissions.some((c: any) => c.commissionId === 'CM40601')).toBe(true);
  });
});
