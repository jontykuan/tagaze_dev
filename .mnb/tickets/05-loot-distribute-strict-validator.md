# 05: Strict Loot Assignment Validator (PT-22)

**What to build:** Pure `validateLootAssignments(pending: LootItemGrant[], assignments: unknown, memberIds: string[]): { valid: true; normalized: Array<{ characterId: string; itemId: string; quantity: number }> } | { valid: false; code: 'NO_PENDING_LOOT' | 'INVALID_ASSIGNMENT'; reason: string }` rejecting empty `pending`, empty/non-array `assignments`, missing/non-integer/non-positive `quantity`, unknown `itemId`, over-allocation, or non-member `characterId`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/lootDistributor.ts`, `src/domain/mission/lootDistributor.test.ts`
**Type / Schema boundary:** Exported from `src/domain/mission/lootDistributor.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `pending = []`, When `validateLootAssignments([], [{ characterId: 'c1', itemId: 'MT21014', quantity: 1 }], ['c1'])` runs, Then `{ valid: false, code: 'NO_PENDING_LOOT' }`.
- [ ] Given `pending = [{ itemId: 'MT21014', quantity: 2 }]`, When `assignments` has `quantity: -500`, `quantity: 99999`, `quantity: undefined`, or `assignments = []`, Then each returns `{ valid: false, code: 'INVALID_ASSIGNMENT' }`.

## Deterministic Verification
- Unit test path: `src/domain/mission/lootDistributor.test.ts`
- Mutation target: `src/domain/mission/lootDistributor.ts`
- Mutants to kill:
  - Removing `Number.isInteger(q)` or `q > 0` check (allowing `undefined`/`NaN`/`-500`) must turn tests red.
