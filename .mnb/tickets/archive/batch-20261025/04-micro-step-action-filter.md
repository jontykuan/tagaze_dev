# 04: Micro-Step Tactical Action Filter

**What to build:** Pure function filtering candidate skills against member assigned tactical action (support, scout, counter, work) and position.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/microStepActionFilter.ts`, `src/domain/mission/microStepActionFilter.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a character with learned skills and an assigned tactical action (e.g. work)
- [ ] When candidate skills are filtered
- [ ] Then only skills whose allowedActions includes the assigned tactical action and whose allowedPositions includes current position are returned.

## Deterministic Verification
- Unit test path: `src/domain/mission/microStepActionFilter.test.ts`
- Mutation target: `src/domain/mission/microStepActionFilter.ts`
