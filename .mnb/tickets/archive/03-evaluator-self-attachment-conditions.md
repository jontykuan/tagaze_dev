# 03: Evaluator Self Attachment Conditions

**What to build:** Extend `ThresholdEvaluator` with self attachment presence and stack check conditions (`SELF_HAS_ATTACHMENT`, `SELF_ATTACHMENT_STACK_GTE`).
**Blocked by:** None (frontier)
**Target files:** `src/domain/skill/thresholdEvaluator.ts`, `src/domain/skill/thresholdEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a context with self attachments containing `poison` at 2 stacks, When condition `SELF_HAS_ATTACHMENT` for `poison` is evaluated, Then it returns true.
- [ ] Given a context with self attachments containing `bleed` at 1 stack, When condition `SELF_ATTACHMENT_STACK_GTE` for `bleed` with value 2 is evaluated, Then it returns false.

## Deterministic Verification
- Unit test path: `src/domain/skill/thresholdEvaluator.test.ts`
- Mutation target: `src/domain/skill/thresholdEvaluator.ts`
