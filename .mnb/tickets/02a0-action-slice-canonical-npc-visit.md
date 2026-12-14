# Ticket 02a0: ActionSlice Canonical NPC Visit Alias (PT-02)

- **Blocked by**: None
- **Target files**: `src/mobile/store/slices/actionSlice.ts`, `src/mobile/components/terminal/story/StoryDialogueCard.test.ts`
- **LOC budget**: <= 12 LOC

## Behavioral Goal
In `ActionSlice.markNpcVisited` (`src/mobile/store/slices/actionSlice.ts:19-34`), after mapping `npcKey` via legacy alias, also resolve its canonical NPC via `findMasterNpc` (`src/data/facilitiesAndNpcs.ts`) and record `visitedNpcs[canonical.id] = true` and `visitedNpcs[String(canonical.numericId)] = true` so human UI tests (`StoryDialogueCard.test.ts`, `CommissionSettlementBugfix.test.ts`) pass with canonical `NP5xxxx` eventLocks.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Visiting "totoro" marks both NP05004 and canonical NP50040
  When ActionSlice.markNpcVisited("totoro") runs
  Then state.visitedNpcs["NP05004"] is true and state.visitedNpcs["NP50040"] is true
```
