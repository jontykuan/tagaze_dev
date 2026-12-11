# 05: Micro-Step Cost and Fallback Action Resolver

**What to build:** Pure function verifying AG and MP constraints against filtered candidates, returning highest priority executable skill or deterministic fallback action.
**Blocked by:** 04-micro-step-action-filter
**Target files:** `src/domain/mission/microStepFallbackResolver.ts`, `src/domain/mission/microStepFallbackResolver.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given candidate skills and remaining AG/MP
- [ ] When cost evaluation runs
- [ ] Then the first affordable candidate is selected, or a standard fallback action for the micro-step is returned if none affordable.

## Deterministic Verification
- Unit test path: `src/domain/mission/microStepFallbackResolver.test.ts`
- Mutation target: `src/domain/mission/microStepFallbackResolver.ts`
