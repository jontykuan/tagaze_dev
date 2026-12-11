# 08: Skill Effect Attachment and Token Disposal Executor

**What to build:** Pure function handling SkillApplyAttachmentEffect and SkillDisposeTokenEffect, applying dropRateBonusPermille and outputting bonus contributions.
**Blocked by:** 07-skill-effect-heal-shield-cleanse-executor
**Target files:** `src/domain/mission/skillAttachmentAndDisposalExecutor.ts`, `src/domain/mission/skillAttachmentAndDisposalExecutor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given apply_attachment or dispose_token effects with target token pool
- [ ] When execution runs
- [ ] Then attachment is appended, target tokens in category are consumed, and bonus contributions plus drop bonuses are emitted.

## Deterministic Verification
- Unit test path: `src/domain/mission/skillAttachmentAndDisposalExecutor.test.ts`
- Mutation target: `src/domain/mission/skillAttachmentAndDisposalExecutor.ts`
