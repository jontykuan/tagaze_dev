# 03: Domain State Auto-Save Pipeline

**What to build:** Attach asynchronous auto-save triggers (`syncCurrentCharacterToServer`) to key domain actions to continuously synchronize progress to the server.
**Blocked by:** 02
**Target files:** `src/mobile/store/terminalStore.ts`, `src/mobile/store/autosave_pipeline.test.ts`
**Size budget:** <= 25 LOC

## Acceptance Criteria
- [ ] Given a player advancing a story act or node, When `setStoryNodeIndex` or `completeAct` is called, Then `syncCurrentCharacterToServer()` is triggered asynchronously.
- [ ] Given a player equipping or unequipping gear or skills, When `toggleEquipSkill` or `equipItemToSlot` completes, Then the updated inventory and skill loadout are saved to server.
- [ ] Given a player logging out, When `logout()` is called, Then an immediate synchronous/awaitable flush saves character state prior to clearing session.

## Deterministic Verification
- Unit test path: `src/mobile/store/autosave_pipeline.test.ts`
