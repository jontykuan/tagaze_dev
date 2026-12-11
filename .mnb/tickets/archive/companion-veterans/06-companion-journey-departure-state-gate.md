# 06: Companion Journey Departure State Gate

**What to build:** Implement `src/domain/social/companionJourneyGate.ts` with `isCompanionInvitable(companion, missionType, isJourneyActive)` that enforces: when `isJourneyActive` is true or status is `on_journey`, group commissions return `false` (invitation blocked), while story missions return `true` (server shadow invocation permitted).
**Blocked by:** 05-act-10000-06-encounter-story-node
**Target files:** `src/domain/social/companionJourneyGate.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a companion with status `on_journey` and a `group` commission invite request, when evaluated, then `isCompanionInvitable` returns `false`.
- [ ] Given a companion with status `on_journey` and a `story` commission invite request, when evaluated, then `isCompanionInvitable` returns `true`.

## Deterministic Verification
- Unit test path: `src/domain/social/companionJourneyGate.test.ts`
- Mutation target: `src/domain/social/companionJourneyGate.ts`
