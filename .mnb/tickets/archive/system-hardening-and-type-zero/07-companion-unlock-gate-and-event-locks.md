# 07: Companion Unlock Gate and Quest Event Locks Alignment

**What to build:** Filter the 4 veteran companions in `src/mobile/store/terminalStore.ts` so they remain locked/hidden until `completedActs.includes('act_10000_06')`; update `MASTER_MAIN_QUEST_AWAKENING.stages` and `src/domain/world/eventLockEvaluator.ts` to canonical IDs (`act_10000_*` and `FC10001~FC10006`).
**Blocked by:** 01
**Target files:** `src/mobile/store/terminalStore.ts`, `src/data/storyActs.ts`, `src/domain/world/eventLockEvaluator.ts`
**Size budget:** <= 20 LOC per module

## Acceptance Criteria
- [ ] Given a new character before completing Act 06, When querying companions in `terminalStore.dbFriends`, Then the 4 veteran companions are hidden.
- [ ] Given a character with `completedActs` containing `'act_10000_06'`, When querying companions, Then all 4 veteran companions are available.
- [ ] Given `MASTER_MAIN_QUEST_AWAKENING`, When examining facility targets, Then all IDs conform to `FC10001~FC10006`.
- [ ] Given `ACT_LOCKS`, When evaluating facility availability in early acts, Then rules match `act_10000_*`.

## Deterministic Verification
- Unit test path: `src/domain/story/act06_encounter.test.ts`, `src/domain/world/eventLockEvaluator.test.ts`
- Mutation target: `src/mobile/store/terminalStore.ts`, `src/data/storyActs.ts`
