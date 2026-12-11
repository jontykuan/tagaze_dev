# 07: Expand Side-Quest Groups 1 to 5 (Forging & Town Mentors Dual-Track)

**What to build:** Expand Side-Quest Groups 1~5 (`QL20112` 百鍛突破 `act_10112_01`..`04`, `QL20108` 老斥侯 `act_10108_01`..`03`, `QL20109` 看護×泰納×貝加 `act_10109_01`..`03`, `QL20110` 工頭舊礦坑 `act_10110_01`..`03`, `QL20111` 侍祭安魂曲 `act_10111_01`..`03`) in `src/data/storyActs.ts` and `src/data/questLines.ts` with Track A (skill) vs Track B (blueprint) branching choices.
**Blocked by:** 04, 05, 06
**Target files:** `src/data/storyActs.ts`, `src/data/questLines.ts`, `src/domain/quest/sidequestGroups1To5.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `QL20112` (`act_10112_01`..`04`), When reaching the final choice node, Then the player can choose between Track A (`SK60001 [雙持心得]` / `SK50207 [震地碎擊]`) and Track B (`MT81002 [殞鐵超重錘圖紙]` / `MT81003 [雙子獵刃圖紙]`).
- [ ] Given `QL20108`, `QL20109`, `QL20110`, and `QL20111`, When inspected in `SEEDED_QUEST_ACTS`, Then each has 3 narrative acts linking to lore (Bluetongue betrayal, sewer interception, fallen heroes' graves) and offers Track A skill vs Track B blueprint (`MT81004`..`MT81007`) choices.

## Deterministic Verification
- Unit test path: `src/domain/quest/sidequestGroups1To5.test.ts`
- Mutation target: `src/data/storyActs.ts`, `src/data/questLines.ts`
