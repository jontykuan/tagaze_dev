# 04: Incident Engine Resonance Delta and Pool Clear Boost

**What to build:** Implement attachment/environment token threshold resonance calculation and +0.15 pool clear boost in `incidentEngine.ts`.
**Blocked by:** 02-pool-clear-evaluator-goal, 03-incident-engine-immunity-and-decay
**Target files:** `src/domain/event/incidentEngine.ts`, `src/domain/event/incidentTriggerPipeline.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given goal is completed and pool hostiles/resources are 0 with remaining ticks, When evaluating trigger, Then rate includes +0.15 pool clear bonus.
- [ ] Given candidate incidents matching active attachments, When evaluating trigger, Then resonance delta scales proportionally with matching attachments.

## Deterministic Verification
- Unit test path: `src/domain/event/incidentTriggerPipeline.test.ts`
- Mutation target: `src/domain/event/incidentEngine.ts`
