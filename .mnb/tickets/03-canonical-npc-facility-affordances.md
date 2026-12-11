# 03: Canonical Facility & NPC Affordance Matching

**What to build:** Update `NpcAffordanceEngine.getAvailableActions` and `terminalStore.getNpcAvailableActions` to match canonical facility IDs (`FC00101`–`FC00108`) and canonical NPC IDs (`NP05001`–`NP05013`), restoring shop, skill training, commission board, and NPC sidequest affordances.
**Blocked by:** None (frontier)
**Target files:** `src/domain/world/npcAffordanceEngine.ts`, `src/mobile/store/terminalStore.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `facility.id` is `'FC00103'` (Forge) and `npc.id` is `'NP05005'` (Foca), When `NpcAffordanceEngine.getAvailableActions` is called, Then `open_forge_shop` and Foca's available sidequest actions are returned.
- [ ] Given `facility.id` is `'FC00104'` (Training Ground) or `'FC00108'` (Sanctuary), When `NpcAffordanceEngine.getAvailableActions` is called, Then `open_skill_training` is returned.
- [ ] Given `facility.id` is `'FC00105'` (Item Shop), When `NpcAffordanceEngine.getAvailableActions` is called, Then `open_item_shop` is returned.

## Deterministic Verification
- Unit test path: `tests/domain/npcAffordanceCanonicalIds.test.ts`
- Mutation target: `src/domain/world/npcAffordanceEngine.ts`
