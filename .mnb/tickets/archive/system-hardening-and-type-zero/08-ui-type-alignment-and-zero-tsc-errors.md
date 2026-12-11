# 08: UI Type Alignment and Zero TSC Errors

**What to build:** Resolve all remaining UI component TypeScript errors in `SkillSubTab.tsx`, `ExpeditionScreen.tsx`, `PartyBoardSection.tsx`, `PartyLobbyStage.tsx`, `EquipSubTab.tsx`, and wire `injectCompanionToLobbySlot` into `PartyLobbyStage.tsx`, achieving 0 compiler errors across the entire codebase (`npx tsc --noEmit`).
**Blocked by:** 01, 02, 07
**Target files:** `src/mobile/components/terminal/party/PartyLobbyStage.tsx`, `src/mobile/components/terminal/menu/SkillSubTab.tsx`, `src/mobile/components/terminal/party/ExpeditionScreen.tsx`, `src/mobile/components/terminal/party/PartyBoardSection.tsx`, `src/mobile/components/terminal/menu/EquipSubTab.tsx`
**Size budget:** Component type cleanups

## Acceptance Criteria
- [ ] Given `PartyLobbyStage.tsx`, When inviting a companion, Then `injectCompanionToLobbySlot` is called and companion is seated into party slot.
- [ ] Given the entire project, When running `npx tsc --noEmit`, Then zero TypeScript errors (exit code 0) are emitted.
- [ ] Given `npm test`, When running full test suite, Then 100% of test files pass.

## Deterministic Verification
- Command: `npx tsc --noEmit`
- Unit test suite: `npm test`
