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
    lootItems.forEach((item, index) => {
      const targetId = order[index % order.length];
      if (!perMemberLoot[targetId]) perMemberLoot[targetId] = [];
      perMemberLoot[targetId].push({ ...item });
    });
  }
  return { perMemberLoot, pendingLeaderLoot: [] };
}
