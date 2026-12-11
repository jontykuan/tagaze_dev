# 01: Support Step Skill Executor Wireup

**What to build:** Wire support micro-step in unifiedMissionEngine to use filterSkillsByMicroStepAndPosition, resolveExecutableOrFallbackSkill, and executeSkillHeal/executeSkillCleanse.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a support member with learned heal or cleanse skill, When support phase executes, Then member executes the skill, deducts AG/MP, and heals or cleanses targets.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineSupport.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
