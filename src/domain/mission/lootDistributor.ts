import type { LootContract } from './types';

export interface LootItemGrant {
  itemId: string;
  quantity: number;
}

export interface LootDistributionResult {
  perMemberLoot: Record<string, LootItemGrant[]>;
  pendingLeaderLoot: LootItemGrant[];
}

export function distributeCommissionLoot(
  contract: LootContract,
  memberIds: string[],
  lootItems: LootItemGrant[],
  rankedMemberIds: string[] = memberIds,
): LootDistributionResult {
  const perMemberLoot: Record<string, LootItemGrant[]> = Object.fromEntries(
    memberIds.map((id) => [id, []]),
  );
  if (contract === 'leader_assign') {
    return { perMemberLoot, pendingLeaderLoot: [...lootItems] };
  }
  const order = contract === 'sorted_contribution' && rankedMemberIds.length > 0 ? rankedMemberIds : memberIds;
  if (order.length > 0) {
    if (contract === 'equal_split') {
      lootItems.forEach((item, index) => {
        const base = Math.floor(item.quantity / order.length);
        const rem = item.quantity % order.length;
        order.forEach((id, mIdx) => {
          const offset = (mIdx - (index % order.length) + order.length) % order.length;
          const qty = base + (offset < rem ? 1 : 0);
          if (qty > 0) {
            if (!perMemberLoot[id]) perMemberLoot[id] = [];
            perMemberLoot[id].push({ itemId: item.itemId, quantity: qty });
          }
        });
      });
    } else {
      lootItems.forEach((item, index) => {
        const targetId = order[index % order.length];
        if (!perMemberLoot[targetId]) perMemberLoot[targetId] = [];
        perMemberLoot[targetId].push({ ...item });
      });
    }
  }
  return { perMemberLoot, pendingLeaderLoot: [] };
}

export type LootValidationResult =
  | { valid: true; normalized: Array<{ characterId: string; itemId: string; quantity: number }> }
  | { valid: false; code: 'NO_PENDING_LOOT' | 'INVALID_ASSIGNMENT'; reason: string };

export function validateLootAssignments(
  pending: LootItemGrant[],
  assignments: unknown,
  memberIds: string[],
): LootValidationResult {
  if (pending.length === 0) return { valid: false, code: 'NO_PENDING_LOOT', reason: 'No pending loot to distribute' };
  if (!Array.isArray(assignments) || assignments.length === 0) {
    return { valid: false, code: 'INVALID_ASSIGNMENT', reason: 'Assignments must be a non-empty array' };
  }
  const remaining = new Map(pending.map((p) => [p.itemId, p.quantity]));
  const members = new Set(memberIds);
  const normalized: Array<{ characterId: string; itemId: string; quantity: number }> = [];
  for (const entry of assignments) {
    const { characterId, itemId, quantity } = (entry ?? {}) as Record<string, unknown>;
    if (typeof characterId !== 'string' || !members.has(characterId)) {
      return { valid: false, code: 'INVALID_ASSIGNMENT', reason: 'Invalid or non-member characterId' };
    }
    if (typeof itemId !== 'string' || !remaining.has(itemId)) {
      return { valid: false, code: 'INVALID_ASSIGNMENT', reason: 'Unknown itemId' };
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      return { valid: false, code: 'INVALID_ASSIGNMENT', reason: 'Quantity must be a positive integer' };
    }
    const left = remaining.get(itemId)! - quantity;
    if (left < 0) return { valid: false, code: 'INVALID_ASSIGNMENT', reason: 'Over-allocated item quantity' };
    remaining.set(itemId, left);
    normalized.push({ characterId, itemId, quantity });
  }
  return { valid: true, normalized };
}
