# 07: E2E Companion Party and Act06 Smoke

**What to build:** An end-to-end integration test `src/server/companion_e2e.test.ts` validating: Act 05 progresses to Act 06, encountering the four companions adds them to the player's friend roster as `COMPANION`, inviting them fills party slots with instant accept, tactical positions can be adjusted in the lobby, and expedition departure completes successfully.
**Blocked by:** 06-companion-journey-departure-state-gate
**Target files:** `src/server/companion_e2e.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a new adventurer completing Act 05, when Act 06 triggers, then the 4 companions become available in the party invite modal.
- [ ] Given a party room with the player and 3 invited companions, when depart is clicked, then the commission executes with the companion snapshots.

## Deterministic Verification
- Unit test path: `src/server/companion_e2e.test.ts`
- Mutation target: `src/server/companion_e2e.test.ts`
