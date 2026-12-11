# 09: Seed Side-Quest Groups 8 to 10 (Symmetric Lore & World Stance Choices)

**What to build:** Seed Side-Quest Groups 8~10 (`QL20116` 藍舌的殘影 `act_10116_01`..`03`, `QL20117` 灰燼中的魔導齒輪 `act_10117_01`..`03`, `QL20118` 魔女的餘燼 `act_10118_01`..`03`) in `src/data/storyActs.ts` and `src/data/questLines.ts`, featuring symmetric dual-perspective entry, `RESTORATION` vs `KINGDOM` stance choices, and Track A skill vs Track B blueprint rewards.
**Blocked by:** 02, 08
**Target files:** `src/data/storyActs.ts`, `src/data/questLines.ts`, `src/domain/quest/sidequestGroups8To10.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `QL20116`, `QL20117`, and `QL20118` in `SEEDED_QUEST_LINES` and `SEEDED_QUEST_ACTS`, When inspected, Then each quest line provides symmetric entry nodes for both Stir and Kingdom perspectives, stance choices (`RESTORATION` vs `KINGDOM`), and Track A (`SK10214 [斷影擊]`, `SK60004 [危機直覺]`, `SK50210 [碎機擊]`, `SK70209 [逆流震爆]`, `SK60005 [魔力節流]`) vs Track B (`MT81011`..`MT81013`) rewards.

## Deterministic Verification
- Unit test path: `src/domain/quest/sidequestGroups8To10.test.ts`
- Mutation target: `src/data/storyActs.ts`, `src/data/questLines.ts`
