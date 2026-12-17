# Ticket 02b: Story Order & Choice Bounds Guard (PT-02)

- **Blocked by**: `02a3-remaining-eventlocks-canonical`
- **Target files**: `src/domain/event/storyPrerequisiteGuard.ts`, `src/domain/event/storyPrerequisiteGuard.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Export `StoryGuardContext` (`{ currentFacilityId?: string; visitedNpcs: Record<string, boolean>; equippedItemIds: string[]; equippedSkills: string[]; completedMissionsCount: number; visitedTabs?: Record<string, boolean>; flags?: Record<string, unknown> }`), `StoryAdvanceValidation` (`{ allowed: true } | { allowed: false; blockedBy: { code: string; reason: string; unlockAction: string } }`), and pure `validateStoryOrderAndChoice(act, acts, completedActs, choiceIndex)`. Stage-number order rule: parse `act.id` prefix + numeric stage `NN` (`/^([a-z]+_\d+)_(\d+)/`); only when `acts` actually contains at least one act with the same prefix and stage `NN - 1`, require at least one matching `NN - 1` act in `completedActs` (supporting branches like `act_10030_03a`/`03b` requiring `02`, while allowing quest-opening `act_10010_01`/`10020_01`/`10101_01` that have no stage `00` in `acts`); validate integer `choiceIndex` in `[0, act.nodes.length - 1]` if provided.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Enforce predecessor stage only when stage N-1 exists in acts
  Given completedActs is []
  When validateStoryOrderAndChoice runs for "act_10000_01"
  Then allowed is false and blockedBy.code is "PREREQUISITE_ACT_INCOMPLETE"
  When validateStoryOrderAndChoice runs for "act_10010_01"
  Then allowed is true
  Given completedActs includes "act_10030_02"
  When validateStoryOrderAndChoice runs for "act_10030_03b"
  Then allowed is true
Scenario: Reject out-of-range choiceIndex
  When validateStoryOrderAndChoice runs for "act_10000_00" with choiceIndex 99
  Then allowed is false and blockedBy.code is "INVALID_CHOICE"
```
