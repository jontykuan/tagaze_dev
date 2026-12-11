# 03: Attachment Stack Explosion Evaluator

**What to build:** Pure evaluator for threshold stack triggers: doom (4 stacks explodes into random debuff) and prayer (7 stacks explodes into 3 buffs).
**Blocked by:** 02-attachment-lifecycle-dot-hot-resolver
**Target files:** `src/domain/mission/attachmentStackExplosionEvaluator.ts`, `src/domain/mission/attachmentStackExplosionEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an entity with 4 stacks of doom or 7 stacks of prayer
- [ ] When stack explosion is evaluated
- [ ] Then the triggering attachment is consumed and replacement transformed attachments are emitted.

## Deterministic Verification
- Unit test path: `src/domain/mission/attachmentStackExplosionEvaluator.test.ts`
- Mutation target: `src/domain/mission/attachmentStackExplosionEvaluator.ts`
