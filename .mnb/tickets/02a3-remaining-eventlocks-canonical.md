# Ticket 02a3: Upgrade Remaining storyActs EventLocks to Canonical NPC IDs (PT-02)

- **Blocked by**: `02a2-ch1-eventlocks-canonical`
- **Target files**: `src/data/storyActs.ts`, `src/data/storyActsCanonical.test.ts`
- **LOC budget**: <= 12 LOC

## Behavioral Goal
Upgrade remaining legacy `NP05xxx` references in `SEEDED_QUEST_ACTS` lines 801-end (`condition.npcId`, `target.npcId`, `targetKey`) to canonical `NP5xxxx` IDs matching `findMasterNpc` (`src/data/facilitiesAndNpcs.ts`).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: All SEEDED_QUEST_ACTS eventLock NPC IDs are canonical
  When iterating every act and node in SEEDED_QUEST_ACTS
  Then no eventLock npcId or targetKey matches /^NP0\d{4}$/
  And every referenced NPC ID resolves non-undefined via findMasterNpc(id)
```
