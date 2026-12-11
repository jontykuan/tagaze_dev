# 05: Evaluator Token Pool Context Expansion

**What to build:** Align token pool conditions in `ThresholdEvaluator` with the 5 canonical pools (`monster`, `resource`, `environment`, `blank`, `hostile`, `carcass`).
**Blocked by:** 03, 04
**Target files:** `src/domain/skill/thresholdEvaluator.ts`, `src/domain/skill/thresholdEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a context with token pools where `hostile` count is 2 and `carcass` count is 1, When condition `HOSTILE_COUNT_GTE` with value 2 is evaluated, Then it returns true.
- [ ] When condition `CARCASS_COUNT_GTE` with value 2 is evaluated, Then it returns false.

## Deterministic Verification
- Unit test path: `src/domain/skill/thresholdEvaluator.test.ts`
- Mutation target: `src/domain/skill/thresholdEvaluator.ts`
