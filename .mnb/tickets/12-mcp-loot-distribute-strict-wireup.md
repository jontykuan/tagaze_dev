# 12: MCP game_distribute_loot Strict Validation Wireup (PT-22)

**What to build:** In `src/server/mcp/executor.ts` (`case 'game_distribute_loot'`), validate `pending` and `assignments` via `validateLootAssignments(pending, a.assignments, party.members.map(m => m.characterId))`. Reject empty/already-distributed `pending` (`NO_PENDING_LOOT`), negative/over-allocated/undefined/non-integer quantities or empty `assignments` (`INVALID_ASSIGNMENT`), returning `isError: true`.
**Blocked by:** `05-loot-distribute-strict-validator`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Error codes `'NO_PENDING_LOOT' | 'INVALID_ASSIGNMENT'`
**Size budget:** <= 15 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `pendingLeaderLoot` is `[{ itemId: 'MT21014', quantity: 2 }]`, When leader passes `quantity: 99999`, `quantity: -500`, or calls a 2nd time after distribution, Then each returns `isError: true` (`INVALID_ASSIGNMENT` / `NO_PENDING_LOOT`) and does not mutate inventory.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Allowing empty `assignments` or `pending.length === 0` to return `success: true` must turn tests red.
