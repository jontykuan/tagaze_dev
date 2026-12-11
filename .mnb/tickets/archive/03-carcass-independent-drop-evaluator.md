# 03: Carcass Independent Drop Evaluator

**What to build:** Implement independent probability drop evaluation for carcass harvesting in work step, where each item in drop table is rolled independently, with skill drop bonus lowering threshold.
**Blocked by:** 01-token-pool-entities-and-expel-filter
**Target files:** `src/domain/mission/carcassDropEvaluator.ts`, `src/domain/mission/carcassDropEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a carcass with multiple drop items and random rolls, When evaluated with skill drop bonus, Then each item rolls independently and returns collected loot items.

## Deterministic Verification
- Unit test path: `src/domain/mission/carcassDropEvaluator.test.ts`
- Mutation target: `src/domain/mission/carcassDropEvaluator.ts`
