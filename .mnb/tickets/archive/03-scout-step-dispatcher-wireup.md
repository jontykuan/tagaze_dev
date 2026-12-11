# 03: Scout Step Dispatcher Wireup

**What to build:** Wire scout micro-step in unifiedMissionEngine to use filterSkillsByMicroStepAndPosition, resolveExecutableOrFallbackSkill, and execute scout actions with AG/MP consumption.
**Blocked by:** 02-work-step-disposal-wireup
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a scout member with learned scout skill, When search phase executes, Then member executes the skill, deducts AG/MP, and reveals tokens or strips monster preemptive status.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineScout.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
