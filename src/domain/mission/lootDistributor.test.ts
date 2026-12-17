import { describe, expect, it } from 'vitest';
import { distributeCommissionLoot, validateLootAssignments } from './lootDistributor';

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

  it('splits item quantities evenly across memberIds for equal_split', () => {
    const result = distributeCommissionLoot('equal_split', ['c1', 'c2'], lootItems, ['c2', 'c1']);
    expect(result.pendingLeaderLoot).toEqual([]);
    expect(result.perMemberLoot).toEqual({
      c1: [{ itemId: 'MT21014', quantity: 1 }],
      c2: [
        { itemId: 'MT21014', quantity: 1 },
        { itemId: 'MT11002', quantity: 1 },
      ],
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

describe('validateLootAssignments', () => {
  const pending = [{ itemId: 'MT21014', quantity: 2 }];

  it('rejects empty pending loot with NO_PENDING_LOOT', () => {
    expect(
      validateLootAssignments([], [{ characterId: 'c1', itemId: 'MT21014', quantity: 1 }], ['c1']),
    ).toMatchObject({ valid: false, code: 'NO_PENDING_LOOT' });
  });

  it('rejects empty or non-array assignments', () => {
    expect(validateLootAssignments(pending, [], ['c1'])).toMatchObject({
      valid: false,
      code: 'INVALID_ASSIGNMENT',
    });
    expect(validateLootAssignments(pending, null, ['c1'])).toMatchObject({
      valid: false,
      code: 'INVALID_ASSIGNMENT',
    });
  });

  it('rejects negative, zero, non-integer, missing, or over-allocated quantities', () => {
    for (const quantity of [-500, 0, 1.5, NaN, undefined, 99999]) {
      expect(
        validateLootAssignments(pending, [{ characterId: 'c1', itemId: 'MT21014', quantity }], ['c1']),
      ).toMatchObject({ valid: false, code: 'INVALID_ASSIGNMENT' });
    }
  });

  it('rejects unknown itemId and non-member characterId', () => {
    expect(
      validateLootAssignments(pending, [{ characterId: 'c1', itemId: 'UNKNOWN', quantity: 1 }], ['c1']),
    ).toMatchObject({ valid: false, code: 'INVALID_ASSIGNMENT' });
    expect(
      validateLootAssignments(pending, [{ characterId: 'c9', itemId: 'MT21014', quantity: 1 }], ['c1']),
    ).toMatchObject({ valid: false, code: 'INVALID_ASSIGNMENT' });
  });

  it('returns normalized assignments when valid', () => {
    expect(
      validateLootAssignments(
        pending,
        [
          { characterId: 'c1', itemId: 'MT21014', quantity: 1 },
          { characterId: 'c2', itemId: 'MT21014', quantity: 1 },
        ],
        ['c1', 'c2'],
      ),
    ).toEqual({
      valid: true,
      normalized: [
        { characterId: 'c1', itemId: 'MT21014', quantity: 1 },
        { characterId: 'c2', itemId: 'MT21014', quantity: 1 },
      ],
    });
  });
});
