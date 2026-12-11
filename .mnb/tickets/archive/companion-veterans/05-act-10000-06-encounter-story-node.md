# 05: Act 10000 06 Encounter Story Node

**What to build:** In `src/data/storyActs.ts`, append `act_10000_06` (第六節：酒館的殘席・休整中的小隊) to `MASTER_MAIN_QUEST_AWAKENING` and `SEEDED_QUEST_ACTS`, detailing the tavern dialogue where the player meets Bobo Miller, Andam, Pafuladi, and Adela, hears about Galeuza's disappearance, and exchanges communication badges to unlock them as friends.
**Blocked by:** 04-companion-tactical-role-reassignment-in-lobby
**Target files:** `src/data/storyActs.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `SEEDED_QUEST_ACTS`, when inspected, then `act_10000_06` exists with speakers 波波米勒, 安達姆, 帕孚拉底, 亞德菈.
- [ ] Given completion of `act_10000_05`, when next act is resolved, then it points to `act_10000_06`.

## Deterministic Verification
- Unit test path: `src/domain/story/act06_encounter.test.ts`
- Mutation target: `src/data/storyActs.ts`
