# 01: Incident Context Types Expansion

**What to build:** Add `triggeredIncidentCount`, `isCompletedGoal`, `isIncidentPhase`, and `activePoolCounts` to `IncidentEvaluationContext`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/event/types.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an `IncidentEvaluationContext`, When populated with `triggeredIncidentCount`, `isCompletedGoal`, `isIncidentPhase`, and `activePoolCounts`, Then TypeScript typecheck compiles with zero errors.

## Deterministic Verification
- Unit test path: `src/domain/event/seededIncidents.test.ts`
- Mutation target: `src/domain/event/types.ts`
