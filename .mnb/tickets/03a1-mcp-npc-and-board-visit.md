# Ticket 03a1: MCP Story Context Builder, NPC Visit & Board Tab Persistence (PT-02)

- **Blocked by**: `02c-story-eventlock-and-facility-guard`
- **Target files**: `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
- **LOC budget**: <= 16 LOC

## Behavioral Goal
Add helper `buildStoryGuardContext(target: StoredCharacter): StoryGuardContext` mapping `equippedSkills` (`Array<{ skillId }>` -> `string[]`), `equippedItems` (string/item object -> `string[]`), `visitedNpcs ?? {}`, `visitedTabs ?? {}`, `flags ?? {}`, `currentFacilityId`, and `completedMissionsCount ?? 0`. Persist `visitedNpcs[npc.id] = true` in `game_interact_npc` (`dialogue`) and `visitedTabs.forum = true` in `game_read_board` (both board-list when `!boardId` and valid board paths) when a character resolves, saving the character to D1.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Interacting with NPC and reading board persist unlock state on character
  When game_interact_npc runs for "NP50040" and game_read_board runs for {}
  Then saved character has visitedNpcs["NP50040"] === true and visitedTabs.forum === true
```
