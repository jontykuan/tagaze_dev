# Ticket 03b: MCP Story Narrative Packet Projection (PT-01)

- **Blocked by**: `03a2-mcp-story-validate-before-write`
- **Target files**: `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
In `game_advance_story`, after validation and persistence succeed, return `title: act.title`, `summary: act.summary`, `lines: act.nodes.map(n => ({ speaker: n.speaker, text: n.text }))`, `choices: act.nodes.flatMap(n => n.choices ?? [])`, and `nextActionHint: act.nodes.find(n => n.eventLock)?.eventLock?.promptText ?? null` inside the `ok(...)` response.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Advancing act_10000_00 returns canonical narrative lines and nextActionHint
  When game_advance_story succeeds for "act_10000_00"
  Then parsed.title is "第零節：甦醒"
  And parsed.lines.length is 5
```
