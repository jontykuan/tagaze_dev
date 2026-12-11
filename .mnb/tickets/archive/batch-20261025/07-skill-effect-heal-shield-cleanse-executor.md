# 07: Skill Effect Heal, Shield and Cleanse Executor

**What to build:** Pure function executing SkillHealEffect, SkillShieldEffect, and SkillCleanseAttachmentEffect (supporting random_negative mode).
**Blocked by:** 06-skill-effect-damage-and-sbpm-executor
**Target files:** `src/domain/mission/skillSupportExecutor.ts`, `src/domain/mission/skillSupportExecutor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given heal, shield, or cleanse effects and target entities
- [ ] When support execution runs
- [ ] Then healed amount, shield buffer, and cleansed negative attachments are returned deterministically.

## Deterministic Verification
- Unit test path: `src/domain/mission/skillSupportExecutor.test.ts`
- Mutation target: `src/domain/mission/skillSupportExecutor.ts`
