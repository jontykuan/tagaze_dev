# 07: Migrate Quests and Story Acts (QL and QA)

**What to build:** Upgrade `src/data/questLines.ts` to `QL10000 ~ QL20101` and `src/data/storyActs.ts` to `QA10000 ~ QA10031`. Rewire event locks, dialogue options, item rewards, and NPC references to use canonical 2-letter + 5-digit IDs.
**Blocked by:** 03, 04, 05, 06
**Target files:**
- `src/data/questLines.ts`
- `src/data/storyActs.ts`
- `src/domain/event/eventLock.ts`
- `src/domain/story/` tests
**Size budget:** Wide refactor (data migration + tests)

## Acceptance Criteria
- [ ] Given `SEEDED_QUEST_LINES`, When audited, Then all quest line IDs match `^QL\d{5}$`.
- [ ] Given `STORY_ACTS`, When audited, Then all act IDs match `^QA\d{5}$` (or numeric acts aligned with QL).
- [ ] Given all event locks in `STORY_ACTS`, When evaluating `TALK_NPC`, `EQUIP_GEAR`, `HOLD_ITEM`, `EQUIP_SKILL`, Then targets match canonical IDs (`NP05001`, `AR04001`, `SK10001`, etc.).

## Deterministic Verification
- Unit test path: `src/domain/story/` test suite, `src/mobile/store/prologue_ux_flow.test.ts`
- Mutation target: `src/data/questLines.ts`, `src/data/storyActs.ts`
