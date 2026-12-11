# 08: Expand Side-Quest Groups 6 to 7 (Outposts & Companion Party)

**What to build:** Expand Side-Quest Group 6 (`QL20113` 綠洲甘泉 `act_10113_01`..`03`, `QL20114` 城寨狩狼令 `act_10114_01`..`03`) and add Group 7 (`QL20115` 酒館殘席：蓋勒烏札的斷盾 `act_10115_01`..`04`) in `src/data/storyActs.ts` and `src/data/questLines.ts` with Track A skill vs Track B blueprint choices.
**Blocked by:** 07
**Target files:** `src/data/storyActs.ts`, `src/data/questLines.ts`, `src/domain/quest/sidequestGroups6To7.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `QL20113` and `QL20114`, When inspected in `SEEDED_QUEST_ACTS`, Then each has 3 acts culminating in Track A (`SK20208 [貼身護衛]` / `SK10209 [穿鱗刺]` / `SK10210 [刈草斬]`) vs Track B (`MT81008` / `MT81009`) choices.
- [ ] Given `QL20115` (`act_10115_01`..`04`), When inspected, Then it features Bobomiler, Andam, Pafuradi, and Adela investigating Galeuza's broken shield, offering Track A (`SK10211 [貫陣突擊]` / `SK10212 [遊身掌]`) vs Track B (`MT81010 [不屈騎士盾圖紙]`).

## Deterministic Verification
- Unit test path: `src/domain/quest/sidequestGroups6To7.test.ts`
- Mutation target: `src/data/storyActs.ts`, `src/data/questLines.ts`
