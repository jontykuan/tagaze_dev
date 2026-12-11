# 03: Companion Instant Accept Lobby Bridge

**What to build:** In `src/domain/social/companionSnapshotInjector.ts`, implement `injectCompanionToLobbySlot` that takes a `MasterFriend` companion and directly produces a party member snapshot with `status: 'accepted'` without awaiting network confirmation.
**Blocked by:** 02-companion-social-filter-and-delete-guard
**Target files:** `src/domain/social/companionSnapshotInjector.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a party lobby and a companion friend ID, when `injectCompanionToLobbySlot` is executed, then the companion is added to the party with status `accepted` and zero latency.
- [ ] Given an injected companion, when inspected, then their equipped skills and basic stats match the seed definition.

## Deterministic Verification
- Unit test path: `src/domain/social/companionSnapshotInjector.test.ts`
- Mutation target: `src/domain/social/companionSnapshotInjector.ts`
