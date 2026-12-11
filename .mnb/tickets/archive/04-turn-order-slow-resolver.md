# 04: Turn Order Slow Resolver

**What to build:** Extend `combatTurnOrderEngine.ts` to respect `slow` attachment stacks: units with slow are moved to the end of the order, sorted by slow stacks descending.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/combatTurnOrderEngine.ts`, `src/domain/mission/combatTurnOrderEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given combat entities where some have slow stacks, When `sortTurnOrder` is invoked, Then entities without slow take turn first by speed descending, followed by entities with slow ordered by slow stacks descending.

## Deterministic Verification
- Unit test path: `src/domain/mission/combatTurnOrderEngine.test.ts`
- Mutation target: `src/domain/mission/combatTurnOrderEngine.ts`
