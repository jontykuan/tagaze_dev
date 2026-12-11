# 03: Incident Engine Origin Immunity and Geometric Decay

**What to build:** Add `isIncidentPhase` short-circuit guard (returning shouldTrigger = false immediately), remove tick inflation, and apply `(0.5)^N` decay to final probability.
**Blocked by:** 01-incident-context-types
**Target files:** `src/domain/event/incidentEngine.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a context with `isIncidentPhase: true`, When `evaluateIncidentTrigger` is called, Then it immediately returns `shouldTrigger: false` and `reason: 'incident_phase_immune'`.
- [ ] Given a context with `triggeredIncidentCount: 1`, When calculating final trigger rate, Then rate is decayed by 50% relative to raw rate.

## Deterministic Verification
- Unit test path: `src/domain/event/incidentTriggerPipeline.test.ts`
- Mutation target: `src/domain/event/incidentEngine.ts`
