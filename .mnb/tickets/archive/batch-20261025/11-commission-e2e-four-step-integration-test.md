# 11: Commission End-to-End Four-Step Integration Test

**What to build:** E2E integration test verifying entire mission loop with 4 micro-steps, attachment applications, token disposal, and contract contribution evaluation.
**Blocked by:** 10-mission-engine-microstep-and-effect-wireup
**Target files:** `src/domain/mission/unifiedMissionEngineE2E.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a party configured with vanguard (counter), guerrilla (scout), aider (support), and rearguard (work)
- [ ] When an entire commission runs to completion
- [ ] Then skills across all 4 micro-steps fire, attachments cycle through ticks, tokens are disposed with bonus contributions, and contract tier evaluates correctly.

## Deterministic Verification
- Unit test path: `src/domain/mission/unifiedMissionEngineE2E.test.ts`
- Mutation target: `src/domain/mission/unifiedMissionEngine.ts`
