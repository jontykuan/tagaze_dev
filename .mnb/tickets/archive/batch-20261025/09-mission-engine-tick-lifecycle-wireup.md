# 09: Mission Engine Tick Lifecycle Wireup

**What to build:** Integrate attachment lifecycle and DOT/HOT periodic resolution into unifiedMissionEngine tick loop, and eliminate obsolete fatigueStacks.
**Blocked by:** 03-attachment-stack-explosion-evaluator
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/mission/unifiedMissionEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a mission tick completing its action cycle
- [ ] When tick post-process runs
- [ ] Then entity attachments have their tick lifecycle resolved and no fatigue stacks are accumulated.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngine.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
