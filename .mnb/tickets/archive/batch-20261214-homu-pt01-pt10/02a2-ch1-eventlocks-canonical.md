# Ticket 02a2: Upgrade Chapter 1 storyActs Lines 495-800 EventLocks to Canonical NPC IDs (PT-02)

- **Blocked by**: `02a1-prologue-eventlocks-canonical`
- **Target files**: `src/data/storyActs.ts`, `src/data/storyActsCanonical.test.ts`
- **LOC budget**: <= 18 LOC

## Behavioral Goal
Upgrade all 15 legacy `NP05xxx` references in `SEEDED_QUEST_ACTS` lines 495-800 (`act_10010_03`..`act_10030_01`, indices 9..20) inside `eventLock` (`condition.npcId`, `target.npcId`) to canonical `NP5xxxx` IDs matching `findMasterNpc` (`src/data/facilitiesAndNpcs.ts`).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: All acts through act index 20 (act_10030_01) have canonical eventLock NPC IDs
  When checking act index 0 through 20 in SEEDED_QUEST_ACTS
  Then no eventLock condition.npcId or target.npcId matches /^NP0\d{4}$/
  And every referenced npcId resolves non-undefined via findMasterNpc(id)
```
