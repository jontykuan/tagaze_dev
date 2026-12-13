# 06: Sidequests QL20102–QL20107 Progression & Item Consumption

**What to build:** Fix `QL20104` (`act_10104_03`) choices to advance to Node 2 (granting `AC09001`) before completing the act, wire `act_10107_02` -> `03` -> `04` transitions in `completeAct`, and consume required quest items (`MT01001` x3, `MT02001` x2, `QT91005` x2) while depositing `onCompleteReward` for `QL20102`–`QL20107`.
**Blocked by:** 05-ql20101-barbary-necklace-wiring
**Target files:** `src/mobile/store/slices/storySlice.ts`, `src/mobile/store/terminalStore.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `currentStoryActId` is `'act_10104_03'` at Node 1, When `couple_encourage_confess` or `couple_advise_caution` is selected, Then `currentStoryNodeIndex` advances to Node 2 so `AC09001` is granted before completing `'act_10104_03'`.
- [ ] Given `currentStoryActId` is `'act_10107_02'` or `'act_10107_03'`, When `completeAct` is called, Then `currentStoryActId` transitions to `'act_10107_03'` and `'act_10107_04'` respectively.
- [ ] Given `act_10102_02`, `act_10103_02`, or `act_10106_02` completes, When `completeAct` executes, Then the exact required item quantities are deducted and `onCompleteReward` is granted.

## Deterministic Verification
- Unit test path: `tests/domain/townSidequests02To07.test.ts`
- Mutation target: `src/mobile/store/slices/storySlice.ts`
