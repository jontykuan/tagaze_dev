# 02: Work Step Token Disposal Wireup

**What to build:** Wire work micro-step in unifiedMissionEngine to use filterSkillsByMicroStepAndPosition, resolveExecutableOrFallbackSkill, and executeSkillDisposeToken for resources and environments.
**Blocked by:** 01-support-step-executor-wireup
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a work member with learned work/harvest skill, When work phase executes, Then member executes the skill, deducts AG/MP, and disposes tokens with yield bonus.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineWork.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
