# 02: Pool Clear Evaluator Goal Completion Requirement

**What to build:** Refactor `PoolClearIncidentEvaluator` to require `isGoalCompleted === true` along with empty hostile and resource counts.
**Blocked by:** 01-incident-context-types
**Target files:** `src/domain/mission/poolClearIncidentEvaluator.ts`, `src/domain/mission/poolClearIncidentEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given pools are empty (`hostile = 0`, `resource = 0`) but goal is not completed, When `shouldTriggerIncident` is called, Then it returns false.
- [ ] Given pools are empty, remainingTicks > 0, and goal is completed, When `shouldTriggerIncident` is called, Then it returns true.

## Deterministic Verification
- Unit test path: `src/domain/mission/poolClearIncidentEvaluator.test.ts`
- Mutation target: `src/domain/mission/poolClearIncidentEvaluator.ts`
