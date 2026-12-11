# Original User Request

## Initial Request — 2026-08-27T01:43:48Z

Refactor the 1,379-line monolithic src/mobile/store/terminalStore.ts into a clean, 100% data-driven, modular architecture consisting of 6 domain store slices and a thin facade (< 250 lines) adhering strictly to CONTEXT.md, Matt Pocock's Deep Modules, and Ponytail's minimal YAGNI principles.

Working directory: d:/cykuan/geminiCLI/TAGAZE
Integrity mode: development

## Requirements

### R1. State Slices Modularization
Extract domain-specific state and logic from 	erminalStore.ts into dedicated store slices in src/mobile/store/slices/:
- characterSlice.ts: Character creation, race/origin initialization, stat allocation & level calculations.
- storySlice.ts: Quest acts progression, node index navigation, and event lock evaluations.
- inventorySlice.ts: 13 canonical body slot equipment management, inventory items, and item granting.
- partySlice.ts: Recruitment boards, departure modes, and 5-position expedition execution engine.
- ctionSlice.ts: Town facilities, dynamic district NPCs, NPC service catalogs, and blackboard visited state.
- chatSlice.ts: Multi-channel IRC communication, system event logger (logSystemEvent), and NPC messages.

### R2. Pure Data-Driven Architecture (Three-Tier Separation)
- Remove all hardcoded constants, mock dictionaries, and string-matching logic from the Store layer.
- All static game definitions must be sourced exclusively from the Data Tier (worldRepo, gameDataRepo, SEEDED_*).
- All business algorithms (expedition token ticking, equipment slot validation, event lock evaluations) must delegate to pure domain functions in src/domain/.

### R3. Thin Store Facade & Backward Compatibility
- Refactor 	erminalStore.ts to become a thin facade (< 250 lines) that combines the 6 store slices.
- Maintain existing public methods and reactive subscription semantics so that all 17 UI components and external callers continue to function without regressions.

## Acceptance Criteria

### Automated Verification
- [ ] All 42 Vitest test suites (181+ tests, including the 17-component UI smoke rendering test suite) pass cleanly with 
px vitest run.
- [ ] 
px expo export -p web builds the web bundle successfully without bundling errors.
- [ ] 	erminalStore.ts is reduced to under 250 lines with zero hardcoded facility/item/dialogue dictionaries.
- [ ] Every slice file in src/mobile/store/slices/ has single responsibility and strictly imports domain engines and data repositories.
