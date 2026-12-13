# 02: Chapter 1 Branching Completion & Quest Rewards

**What to build:** Grant `onCompleteReward` upon completing `QL10010` (`act_10010_05`), `QL10020` (`act_10020_05`), and `QL10030` (`act_10030_04`), and evaluate mutually exclusive branch acts (`03a` / `03b`) as completed in `QuestSubTab` once the terminal act (`act_10030_04`) is in `completedActs`.
**Blocked by:** 01-prologue-act05-06-progression
**Target files:** `src/mobile/store/slices/storySlice.ts`, `src/mobile/components/terminal/menu/QuestSubTab.tsx`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `completedActs` includes `'act_10030_01'`, `'act_10030_02'`, `'act_10030_03a'`, and `'act_10030_04'`, When `QuestSubTab` evaluates `QL10030` completion, Then `isLineCompleted` is `true` despite `'act_10030_03b'` not being taken.
- [ ] Given `act_10010_05`, `act_10020_05`, or `act_10030_04` completes, When `completeAct` executes, Then the corresponding `QuestLine.onCompleteReward` (Silver, EXP, Reputation) is deposited into character state.

## Deterministic Verification
- Unit test path: `tests/domain/chapter1Completion.test.ts`
- Mutation target: `src/mobile/store/slices/storySlice.ts`
