# 07: Sidequests QL20116–QL20118 Stance Split & QL20108–QL20118 Rewards

**What to build:** Split the combined stance + reward choices in `act_10116_03`, `act_10117_03`, and `act_10118_03` into two sequential nodes (Node 1: Stance selection advancing to Node 2; Node 2: Skill/Blueprint track selection), and deposit `QuestLine.onCompleteReward` upon completing all `QL20108`–`QL20118` tracks.
**Blocked by:** 06-ql20102-to-ql20107-sidequest-fixes
**Target files:** `src/data/storyActs.ts`, `src/mobile/store/slices/storySlice.ts`, `src/mobile/components/terminal/story/StoryDialogueCard.tsx`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `currentStoryActId` is `'act_10116_03'`, `'act_10117_03'`, or `'act_10118_03'` at Node 0 (`nodeOrder: 1`), When the player selects a faction stance (`*_stance_restoration` or `*_stance_kingdom`), Then the stance flag is recorded and `currentStoryNodeIndex` advances to Node 1 (`nodeOrder: 2`) to present the skill/blueprint reward choices.
- [ ] Given any `ql20108_track_*` through `ql20118_track_*` choice is selected, When `handleStoryChoice` executes, Then the selected skill or blueprint item is granted AND the corresponding `QuestLine.onCompleteReward` (Silver, EXP, Reputation) is deposited.

## Deterministic Verification
- Unit test path: `tests/domain/mentorAndStanceSidequests.test.ts`
- Mutation target: `src/mobile/store/slices/storySlice.ts`
