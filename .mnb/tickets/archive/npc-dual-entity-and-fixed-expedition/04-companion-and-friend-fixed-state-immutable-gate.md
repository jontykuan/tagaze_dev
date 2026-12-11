# 04: Companion and Friend Fixed State Immutable Gate

**What to build:** In `src/domain/social/companionSnapshotInjector.ts` and `src/mobile/store/slices/partySlice.ts`, guarantee that invited companions/friends are always created fresh from master data and undergo zero state mutation upon expedition completion.
**Blocked by:** `01`, `03`
**Target files:** `src/domain/social/companionSnapshotInjector.ts`, `src/mobile/store/slices/partySlice.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an invited companion in `invitedFriends`, When starting an expedition, Then they are injected with exact stats from `SEEDED_FRIENDS`.
- [ ] Given settlement rewards deposited via `onDepositRewards`, When checked, Then only the human player receives EXP/silver/reputation; companions receive zero mutation.

## Deterministic Verification
- Unit test path: `src/domain/story/sidequests_and_bounds.test.ts`
