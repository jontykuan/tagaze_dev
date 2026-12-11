# Handoff Report — Survey Explorer 1: Store Architecture & Domain Extraction

## 1. Observation
- Inspected `d:/cykuan/geminiCLI/TAGAZE/src/mobile/store/terminalStore.ts` (1,398 lines, 51,457 bytes).
- Identified 33 state properties, 38 action methods, 15 types/interfaces, and 3 persistence helper functions.
- Analyzed cross-module usages in 33 files across `src/mobile/components/`, `src/mobile/screens/`, `src/domain/`, and test suites.
- Discovered business logic embedded directly in `terminalStore.ts`:
  - `completeAct()` (Lines 697–821): 124 lines of hardcoded quest stage rewards and broadcast notices.
  - `equipItemToSlot()` (Lines 977–1002): 25 lines of slot collision detection.
  - `advanceSideQuest()` (Lines 902–936): 34 lines of hardcoded side quest stage rewards for `quest_pigeon_gang`.
- Checked existing drafts in `src/mobile/store/slices/`: 4 class-based files with outdated imports and broken syntax that need clean replacement with standard Zustand `StateCreator` slices.

## 2. Logic Chain
1. **Separation of Concerns**: The store currently mixes UI state routing, database syncing, quest state machines, equipment slot validation, expedition calculations, and chat broadcasting into a single monolithic class.
2. **Modular Slice Architecture**: Grouping into 6 distinct slices (`characterSlice`, `storySlice`, `inventorySlice`, `partySlice`, `actionSlice`, `chatSlice`) plus a `rootAppSlice` isolates domain logic, making each slice < 200 lines and easily testable.
3. **Pure Domain Extraction**: Moving the `completeAct` transition table to `src/domain/story/questActEngine.ts` and delegating slot conflicts to `src/domain/equipment/equipmentSlotEngine.ts` enforces the 3-Tier Data-Driven architecture mandated by `AGENTS.md` and `CONTEXT.md`.
4. **Zustand StateCreator Pattern**: Using `StateCreator<TerminalStoreState, [], [], Slice>` provides `get()` access across slices (e.g. party reading character stats, story granting inventory items) while maintaining 100% strict TypeScript types.
5. **Zero-Regression Facade**: Providing a Proxy/wrapper around `useTerminalStore` ensures that both direct store access (`terminalStore.character`) and factory instantiation (`createTerminalStore()`) work seamlessly with existing React components and test suites.

## 3. Caveats
- `_activeMissionResult` is currently stored as an untyped private property on `terminalStore` during expedition ticks. In `partySlice`, it should be explicitly typed as `HiruruExpeditionResult | null`.
- LocalStorage persistence in React Native / Expo web environments should gracefully fall back if `localStorage` is unavailable.

## 4. Conclusion
The monolithic `terminalStore.ts` can be successfully modularized into 6 domain slices and reduced to a thin facade of < 150 lines. The full mapping, method signatures, cross-slice dependency graph, and implementation blueprint are documented in `d:/cykuan/geminiCLI/TAGAZE/.agents/teamwork_preview_explorer_survey_1/report.md`.

## 5. Verification Method
1. Inspect `report.md` at `d:/cykuan/geminiCLI/TAGAZE/.agents/teamwork_preview_explorer_survey_1/report.md`.
2. Verify all line number references against `src/mobile/store/terminalStore.ts`.
3. Downstream implementation can be validated against:
   - `npm run test` or `npx vitest run src/mobile/store/terminalStore.test.ts`
   - `npx vitest run src/mobile/components/terminal/ComponentSmoke.test.tsx`
