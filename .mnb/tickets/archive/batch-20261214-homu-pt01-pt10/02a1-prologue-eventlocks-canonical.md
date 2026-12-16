# Ticket 02a1: Upgrade storyActs Lines 180-490 EventLocks to Canonical NPC IDs (PT-02)

- **Blocked by**: `02a0-action-slice-canonical-npc-visit`
- **Target files**: `src/data/storyActs.ts`, `src/data/storyActsCanonical.test.ts`, `src/mobile/App.test.ts`, `src/mobile/components/terminal/ActionView.test.ts`
- **LOC budget**: <= 18 LOC

## Behavioral Goal
Upgrade all 13 legacy `NP05xxx` references in `SEEDED_QUEST_ACTS` lines 180-490 (`act_10000_00`..`act_10010_02`) inside `eventLock` (`condition.npcId`, `target.npcId`) and `{{npc:NP05001}}` to canonical `NP5xxxx` IDs matching `findMasterNpc` (`src/data/facilitiesAndNpcs.ts`), preserving `numericNpcId`. Update `'NP05004'` expectations in `src/mobile/App.test.ts:59` and `src/mobile/components/terminal/ActionView.test.ts:22,52` to `'NP50040'`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Acts act_10000_00 through act_10010_02 eventLock NPC IDs resolve via findMasterNpc
  When iterating act_10000_00 through act_10010_02 in SEEDED_QUEST_ACTS
  Then no npcId matches /^NP0\d{4}$/
  And every eventLock npcId resolves non-undefined via findMasterNpc(id)
```
