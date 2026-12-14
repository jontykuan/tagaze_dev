# Ticket 09: LootContract leader_assign & Pure Loot Distributor (PT-05)

- **Blocked by**: None
- **Target files**: `src/domain/mission/types.ts`, `src/domain/mission/lootDistributor.ts`, `src/domain/mission/lootDistributor.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Extend `LootContract = 'equal_split' | 'sorted_contribution' | 'leader_assign'` in `src/domain/mission/types.ts`. Export `LootItemGrant { itemId: string; quantity: number }`, `LootDistributionResult { perMemberLoot: Record<string, LootItemGrant[]>; pendingLeaderLoot: LootItemGrant[] }`, and pure `distributeCommissionLoot(contract, memberIds, lootItems, rankedMemberIds)`. Rules: initialize `perMemberLoot` with `[]` per memberId; `leader_assign` puts all `lootItems` into `pendingLeaderLoot`; `equal_split` assigns items round-robin across `memberIds`; `sorted_contribution` assigns items round-robin starting with `rankedMemberIds[0]`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: leader_assign stages items in pendingLeaderLoot while equal_split round-robins
  Given memberIds ["c1", "c2"] and lootItems [{ itemId: "MT21014", quantity: 2 }, { itemId: "MT11002", quantity: 1 }]
  When distributeCommissionLoot runs with "leader_assign"
  Then pendingLeaderLoot has 2 entries and perMemberLoot is { c1: [], c2: [] }
  When distributeCommissionLoot runs with "equal_split"
  Then perMemberLoot.c1 has [{ itemId: "MT21014", quantity: 2 }] and perMemberLoot.c2 has [{ itemId: "MT11002", quantity: 1 }]
```
