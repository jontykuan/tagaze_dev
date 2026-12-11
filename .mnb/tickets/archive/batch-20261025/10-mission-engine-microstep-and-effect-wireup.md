# 10: Mission Engine Micro-Step and Effect Dispatcher Wireup

**What to build:** Replace legacy hardcoded combat attack in unifiedMissionEngine with micro-step action filtering and effect executors across support, scout, counter, and work.
**Blocked by:** 05-micro-step-cost-and-fallback-resolver, 08-skill-effect-attachment-and-token-disposal-executor, 09-mission-engine-tick-lifecycle-wireup
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/mission/unifiedMissionEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given member executing their assigned micro-step action turn
- [ ] When action turn runs
- [ ] Then skill matching allowedActions is dispatched, concrete SkillEffectPrimitives are executed, and tokenPool modifications are recorded.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngine.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
