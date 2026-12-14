# Ticket 04: MCP Dynamic Affordances (PT-02)

- **Blocked by**: `02c-story-eventlock-and-facility-guard`, `03a1-mcp-npc-and-board-visit`
- **Target files**: `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Update `game_get_affordances` while keeping `semanticDescription` (`安迦羅`) and facility navigation actions: when caller resolves a `StoredCharacter`, build `ctx = buildStoryGuardContext(target)` and evaluate **all** uncompleted prologue acts (`act_10000_00`..`act_10000_05`) via `validateStoryAdvance`. Allowed acts append `{ action: 'advance_story', target: act.id, label: act.title, purpose: act.summary }` to `availableActions`; blocked acts append `{ action: 'advance_story', target: act.id, label: act.title, blockedBy: v.blockedBy }` to `blockedActions`. Anonymous/uncreated callers return default town `availableActions` and `blockedActions: []`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Newly created character sees act_10000_00 available and act_10000_01..05 blocked
  When Muse character with completedActs=[] calls game_get_affordances
  Then availableActions contains an entry with target "act_10000_00"
  And blockedActions contains an entry with target "act_10000_01" and blockedBy.unlockAction defined
```
