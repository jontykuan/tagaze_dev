# 07: Unified Mission Engine Greedy Integration

**What to build:** Integrate the greedy sequence evaluator into `unifiedMissionEngine.ts` to ensure player and companions strictly idle when all equipped skills fail conditions or lack AG.
**Blocked by:** 06
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/mission/unifiedMissionEngineE2E.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a mission tick where a member has equipped skills whose custom threshold conditions are not met, When resolving the microstep action, Then the member idles for that step instead of executing an unconditioned fallback.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineE2E.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
