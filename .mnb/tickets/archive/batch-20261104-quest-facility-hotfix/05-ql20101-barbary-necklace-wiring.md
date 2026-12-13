# 05: Sidequest QL20101 Barbary Necklace Phase 1 & 2 Wiring

**What to build:** Wire `act_10101_01` through `act_10101_06` sequential progression in `StorySlice.completeAct`, trigger `mail_sanai_invitation` via mail repo in `act_10101_04`, mark `act_10101_06` completed on `borrow_strange_knife`, route `act_10101_07` choices to `act_10101_08a` / `act_10101_08b`, and include Phase 2 acts in `QL20101.actIds`.
**Blocked by:** None (frontier)
**Target files:** `src/mobile/store/slices/storySlice.ts`, `src/data/storyActs.ts`, `src/data/questLines.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `currentStoryActId` is `'act_10101_01'` through `'act_10101_05'`, When `completeAct` is called, Then `currentStoryActId` advances to the next sequential act (`02`..`06`) instead of exiting to main story.
- [ ] Given `currentStoryActId` is `'act_10101_06'` and character has `>= 5000` silver, When `handleStoryChoice('borrow_strange_knife')` executes, Then `'act_10101_06'` is added to `completedActs` and `currentStoryActId` becomes `'act_10101_07'`.
- [ ] Given `currentStoryActId` is `'act_10101_07'`, When `barbary_branch_give_knife` or `barbary_branch_go_hideout` is chosen, Then `currentStoryActId` transitions to `'act_10101_08a'`; When `barbary_branch_return_mansion` is chosen, Then it transitions to `'act_10101_08b'`.

## Deterministic Verification
- Unit test path: `tests/domain/barbaryNecklaceQuest.test.ts`
- Mutation target: `src/mobile/store/slices/storySlice.ts`
