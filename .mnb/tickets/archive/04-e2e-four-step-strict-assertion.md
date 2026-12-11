# 04: Commission E2E Four Step Strict Assertion

**What to build:** Support multi-member party in executeCommission and assert all 4 micro-step event types in unifiedMissionEngineE2E.test.ts.
**Blocked by:** 01-support-step-executor-wireup, 02-work-step-disposal-wireup, 03-scout-step-dispatcher-wireup
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/mission/unifiedMissionEngineE2E.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a 4-man party with configured actions across all 4 micro-steps (combat, search, support, work), When executeCommission runs, Then all 4 event types (COMBAT_ATTACK, SEARCH_REVEAL/STRIP, SUPPORT_HEAL/DISPEL, WORK_HARVEST) strictly exist in logEvents.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineE2E.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
