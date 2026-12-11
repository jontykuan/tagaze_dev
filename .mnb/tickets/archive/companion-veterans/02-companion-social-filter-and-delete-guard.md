# 02: Companion Social Filter and Delete Guard

**What to build:** Implement `src/domain/social/companionManager.ts` providing `isCompanionFriend`, `canDeleteFriend` (returning false for companions), and `calculateEffectiveFriendCount` (excluding companions from quota).
**Blocked by:** 01-companion-types-and-seed-definitions
**Target files:** `src/domain/social/companionManager.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a friend record with `friendType: 'COMPANION'`, when `canDeleteFriend` is called, then it returns `false`.
- [ ] Given a list of friends containing 4 companions and 2 regular players, when `calculateEffectiveFriendCount` is called, then it returns `2`.

## Deterministic Verification
- Unit test path: `src/domain/social/companionManager.test.ts`
- Mutation target: `src/domain/social/companionManager.ts`
