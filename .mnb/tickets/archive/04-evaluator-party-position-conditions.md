# 04: Evaluator Party Position Conditions

**What to build:** Extend `ThresholdEvaluator` to check target party positions (`vanguard`, `guerrilla`, `aider`, `rearguard`) for HP% thresholds rather than teammate IDs.
**Blocked by:** None (frontier)
**Target files:** `src/domain/skill/thresholdEvaluator.ts`, `src/domain/skill/thresholdEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a context with party positions where `vanguard` HP is 35% and `aider` HP is 90%, When evaluating condition `POSITION_HP_LT` on `vanguard` with value 40, Then it returns true.
- [ ] Given the same context, When evaluating condition `POSITION_HP_LT` on `aider` with value 50, Then it returns false.

## Deterministic Verification
- Unit test path: `src/domain/skill/thresholdEvaluator.test.ts`
- Mutation target: `src/domain/skill/thresholdEvaluator.ts`
