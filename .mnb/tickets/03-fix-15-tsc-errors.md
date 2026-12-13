# 03: Resolve 15 Baseline TypeScript Compilation Errors

**What to build:** Fix all 15 baseline `npx tsc --noEmit` errors across 6 files: add `critDamageBonus?: number` to `MasterItem.advancedModifiers` in `src/data/items.ts`, align `MasterNpc`/`MasterFriend` property accesses and replace unresolved `handleSelectThread(selectedThread)` calls with `setSelectedThread({ ...selectedThread })` in `src/mobile/screens/ForumScreen.tsx`, and narrow nullable assertions in the 3 test files.
**Blocked by:** None (frontier)
**Target files:** `src/data/items.ts`, `src/domain/economy/blueprintForgeExpansion.test.ts`, `src/domain/mission/microStepFallbackResolver.test.ts`, `src/mobile/screens/ForumScreen.tsx`, `src/mobile/store/character_creation_sync.test.ts`, `src/mobile/store/full_persistence_audit.test.ts`
**Type / Schema boundary:** `MasterItem['advancedModifiers']` includes `critDamageBonus?: number`; `ForumScreen.tsx` lines `254,255,265,430,460` match `MasterNpc`/`MasterFriend` fields and call `setSelectedThread({ ...selectedThread })`.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given the repository on `fix/board-followups`, When `npx tsc --noEmit` executes, Then exit code equals `0` and stdout error count equals `0`.
- [ ] Given `blueprintForgeExpansion.test.ts`, `microStepFallbackResolver.test.ts`, `character_creation_sync.test.ts`, and `full_persistence_audit.test.ts`, When `npx vitest run` executes on them, Then all assertions pass with `0` failures.

## Deterministic Verification
- Unit test path: `src/domain/economy/blueprintForgeExpansion.test.ts`, `src/domain/mission/microStepFallbackResolver.test.ts`, `src/mobile/store/character_creation_sync.test.ts`, `src/mobile/store/full_persistence_audit.test.ts`
- Mutation target: `src/data/items.ts`, `src/mobile/screens/ForumScreen.tsx`
- Mutants to kill:
  - Removing `critDamageBonus?: number` from `MasterItem.advancedModifiers` must cause `tsc --noEmit` to fail on `src/data/items.ts(876,41)`.
  - Leaving `handleSelectThread` unresolved in `ForumScreen.tsx` must cause `tsc --noEmit` to fail on lines `430,460`.
