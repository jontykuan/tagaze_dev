# Ticket 03a2: MCP Validate-Before-Write in game_advance_story (PT-02)

- **Blocked by**: `03a1-mcp-npc-and-board-visit`
- **Target files**: `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
- **LOC budget**: <= 15 LOC

## Behavioral Goal
Extend `err(code, message, extra?)` (`src/server/mcp/executor.ts`) to merge optional `extra` keys while preserving `{ error, message }`. In `game_advance_story`, call `validateStoryAdvance(act, SEEDED_QUEST_ACTS, completedBefore, a.choiceIndex, buildStoryGuardContext(target))` **before** calling `store.markActCompleted` or `store.saveCharacter`. On failure return `err(v.blockedBy.code, v.blockedBy.reason, { blockedBy: v.blockedBy })`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Invalid choiceIndex fails before markActCompleted writes to D1
  Given character completed nothing
  When game_advance_story is called with actId "act_10000_00" and choiceIndex 999
  Then response.isError is true, parsed.error is "INVALID_CHOICE", and parsed.blockedBy.unlockAction is defined
  And store.getCompletedActs(char.id) does not contain "act_10000_00"
```
