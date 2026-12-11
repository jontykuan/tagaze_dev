# 02: Character Creation Immediate Server Sync

**What to build:** Synchronize custom name, gender, race, and origin directly to the server database when finalized in Act 00 Node 2 and Node 3, eliminating the `'未知的冒險者'` placeholder.
**Blocked by:** 01
**Target files:** `src/mobile/components/terminal/story/StoryDialogueCard.tsx`, `src/mobile/store/terminalStore.ts`, `src/mobile/store/character_creation_sync.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a character setting name in Act 00 Node 2, When `handleConfirmName` is triggered, Then `terminalStore.syncCurrentCharacterToServer()` is called and updates the character record on the server.
- [ ] Given a character selecting race and origin in Act 00 Node 3, When `handleFinalizeCharacterSetup` is executed, Then the server record reflects the chosen race and origin.
- [ ] When character selection loads from server, Then `isCharValid` evaluates to `true` and displays the character slot as `[已建立]`.

## Deterministic Verification
- Unit test path: `src/mobile/store/character_creation_sync.test.ts`
