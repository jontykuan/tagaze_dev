# Ticket 02c: Story EventLock & Facility Prerequisite Guard (PT-02)

- **Blocked by**: `02b-story-order-and-choice-guard`
- **Target files**: `src/domain/event/storyPrerequisiteGuard.ts`, `src/domain/event/storyPrerequisiteGuard.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Add pure `validateStoryAdvance(act, acts, completedActs, choiceIndex, ctx): StoryAdvanceValidation`: call `validateStoryOrderAndChoice` first, then iterate `act.nodes` with `eventLock`. Enforce `lock.target?.facilityId` against `ctx.currentFacilityId` (`FACILITY_MISMATCH`), and evaluate `evaluateEventLock(lock, ctx)` (`src/domain/event/eventLock.ts`) so both `lock.condition` (`TALK_NPC`, `EQUIP_GEAR`, `EQUIP_SKILL`, `SWITCH_TAB`, `COMPLETE_STANDARD_MISSION`) and legacy `lock.lockType` are checked (`EVENT_LOCK_UNMET`, with `unlockAction` naming the required MCP tool).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Enforce facilityId match and evaluateEventLock (including SWITCH_TAB)
  Given completedActs is ["act_10000_00"] and ctx.currentFacilityId is "FC00101"
  When validateStoryAdvance runs for "act_10000_01"
  Then allowed is false and blockedBy.code is "FACILITY_MISMATCH"
  Given completedActs includes "act_10000_04", currentFacilityId is "FC00105", visitedNpcs["NP50070"] is true, visitedTabs={}
  When validateStoryAdvance runs for "act_10000_05"
  Then allowed is false and blockedBy.code is "EVENT_LOCK_UNMET"
```
