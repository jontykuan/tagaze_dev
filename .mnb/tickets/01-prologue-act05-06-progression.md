# 01: Prologue Act 05-06 Progression & Friend Unlock

**What to build:** Connect `act_10000_05` completion to `act_10000_06`, register `act_10000_06` in `QL10000.actIds`, and transition `act_10000_06` to `act_10010_01` with `QL10000` completion rewards, unlocking the 4 tavern companions and `QL20115`.
**Blocked by:** None (frontier)
**Target files:** `src/data/questLines.ts`, `src/mobile/store/slices/storySlice.ts`, `src/data/storyActs.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `currentStoryActId` is `'act_10000_05'`, When `completeAct('act_10000_05')` is invoked, Then `completedActs` contains `'act_10000_05'` and `currentStoryActId` transitions to `'act_10000_06'`.
- [ ] Given `currentStoryActId` is `'act_10000_06'`, When `completeAct('act_10000_06')` is invoked, Then `completedActs` contains `'act_10000_06'`, `QL10000` reward (+500 Silver, +100 EXP, +5 Rep) is granted, `dbFriends` returns the 4 tavern companions, and `currentStoryActId` transitions to `'act_10010_01'`.

## Deterministic Verification
- Unit test path: `tests/domain/prologueProgression.test.ts`
- Mutation target: `src/mobile/store/slices/storySlice.ts`
