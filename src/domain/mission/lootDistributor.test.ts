import { describe, expect, it } from 'vitest';
import { distributeCommissionLoot } from './lootDistributor';

describe('distributeCommissionLoot', () => {
  const lootItems = [
    { itemId: 'MT21014', quantity: 2 },
    { itemId: 'MT11002', quantity: 1 },
  ];

  it('stages all items in pendingLeaderLoot for leader_assign', () => {
    const result = distributeCommissionLoot('leader_assign', ['c1', 'c2'], lootItems, ['c2', 'c1']);
    expect(result.pendingLeaderLoot).toEqual(lootItems);
    expect(result.perMemberLoot).toEqual({ c1: [], c2: [] });
  });

  it('round-robins items across memberIds for equal_split', () => {
    const result = distributeCommissionLoot('equal_split', ['c1', 'c2'], lootItems, ['c2', 'c1']);
    expect(result.pendingLeaderLoot).toEqual([]);
    expect(result.perMemberLoot).toEqual({
      c1: [{ itemId: 'MT21014', quantity: 2 }],
      c2: [{ itemId: 'MT11002', quantity: 1 }],
    });
  });

  it('round-robins items starting with rankedMemberIds[0] for sorted_contribution', () => {
    const result = distributeCommissionLoot('sorted_contribution', ['c1', 'c2'], lootItems, ['c2', 'c1']);
    expect(result.pendingLeaderLoot).toEqual([]);
    expect(result.perMemberLoot).toEqual({
      c1: [{ itemId: 'MT11002', quantity: 1 }],
      c2: [{ itemId: 'MT21014', quantity: 2 }],
    });
  });
});
