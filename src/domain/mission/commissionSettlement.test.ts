import { describe, it, expect } from 'vitest';
import { calculateCommissionSettlement, normalizeCanonicalRole } from './commissionSettlement';
import { SEEDED_COMMISSIONS } from '../../data/commissions';

describe('Commission Settlement (Per-Member Pool x Multi-Role Synergy x Overachievement)', () => {
  it('normalizes role aliases to the 4 canonical roles', () => {
    expect(normalizeCanonicalRole('scout')).toBe('guerrilla');
    expect(normalizeCanonicalRole('guerrilla')).toBe('guerrilla');
    expect(normalizeCanonicalRole('support')).toBe('aider');
    expect(normalizeCanonicalRole('aider')).toBe('aider');
    expect(normalizeCanonicalRole('vanguard')).toBe('vanguard');
    expect(normalizeCanonicalRole('rearguard')).toBe('rearguard');
  });

  it('keeps F/E rank solo-friendly (1.00x) while rewarding 2-role parties', () => {
    const soloE = calculateCommissionSettlement({
      rank: 'E',
      baseSilver: 250,
      baseExp: 180,
      partySize: 1,
      memberRoles: ['vanguard'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 4 }
    });
    expect(soloE.partyMultiplier).toBe(1.0);
    expect(soloE.achievementRate).toBe(1.0);
    expect(soloE.perMemberSilver).toBe(250);
    expect(soloE.bonusLootDraws).toBe(0);

    const duoE = calculateCommissionSettlement({
      rank: 'E',
      baseSilver: 250,
      baseExp: 180,
      partySize: 2,
      memberRoles: ['vanguard', 'scout'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 3 }
    });
    expect(duoE.distinctRoles).toBe(2);
    expect(duoE.partyMultiplier).toBe(1.15);
    expect(duoE.achievementRate).toBe(1.15);
    expect(duoE.perMemberSilver).toBeGreaterThan(soloE.perMemberSilver);
  });

  it('caps solo D/C rank achievement and rewards 3-4 distinct roles with higher payout and bonus loot', () => {
    const soloD = calculateCommissionSettlement({
      rank: 'D',
      baseSilver: 500,
      baseExp: 360,
      partySize: 1,
      memberRoles: ['vanguard'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 5 }
    });
    expect(soloD.partyMultiplier).toBe(0.75);
    expect(soloD.achievementRate).toBe(0.8);
    expect(soloD.perMemberSilver).toBe(300);
    expect(soloD.bonusLootDraws).toBe(0);

    const trioD = calculateCommissionSettlement({
      rank: 'D',
      baseSilver: 500,
      baseExp: 360,
      partySize: 3,
      memberRoles: ['vanguard', 'guerrilla', 'aider'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 4 }
    });
    expect(trioD.distinctRoles).toBe(3);
    expect(trioD.partyMultiplier).toBe(1.2);
    expect(trioD.achievementRate).toBe(1.3);
    expect(trioD.perMemberSilver).toBe(780);
    expect(trioD.bonusLootDraws).toBe(1);

    const quadC = calculateCommissionSettlement({
      rank: 'C',
      baseSilver: 1000,
      baseExp: 780,
      partySize: 4,
      memberRoles: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 4, glory: 2 }
    });
    expect(quadC.distinctRoles).toBe(4);
    expect(quadC.partyMultiplier).toBe(1.35);
    expect(quadC.achievementRate).toBe(1.45);
    expect(quadC.perMemberSilver).toBe(1957);
    expect(quadC.bonusLootDraws).toBe(2);
  });

  it('does not inflate distinctRoles when aliases duplicate the same canonical role', () => {
    const dupRoles = calculateCommissionSettlement({
      rank: 'D',
      baseSilver: 500,
      baseExp: 360,
      partySize: 2,
      memberRoles: ['guerrilla', 'scout'],
      remainingHostileOrUnknown: 0,
      settlementTokens: { diligence: 5 }
    });
    expect(dupRoles.distinctRoles).toBe(1);
    expect(dupRoles.achievementCap).toBe(0.8);
    expect(dupRoles.bonusLootDraws).toBe(0);
  });

  it('penalizes achievementRate when hostile/unknown tokens remain uncleared', () => {
    const messy = calculateCommissionSettlement({
      rank: 'D',
      baseSilver: 500,
      baseExp: 360,
      partySize: 3,
      memberRoles: ['vanguard', 'guerrilla', 'aider'],
      remainingHostileOrUnknown: 6,
      settlementTokens: {}
    });
    expect(messy.achievementRate).toBe(0.7);
    expect(messy.bonusLootDraws).toBe(0);
  });

  it('enforces monotonic silver progression across F < E < D < C repeatable commissions', () => {
    const repeatables = SEEDED_COMMISSIONS.filter((c) => !c.isOneTimeStory);
    const maxByRank = (r: string) =>
      Math.max(...repeatables.filter((c) => c.rank === r).map((c) => c.rewardSilver ?? 0));
    const minByRank = (r: string) =>
      Math.min(...repeatables.filter((c) => c.rank === r).map((c) => c.rewardSilver ?? 0));

    expect(maxByRank('F')).toBeLessThan(minByRank('E'));
    expect(maxByRank('E')).toBeLessThan(minByRank('D'));
    expect(maxByRank('D')).toBeLessThan(minByRank('C'));
  });
});
