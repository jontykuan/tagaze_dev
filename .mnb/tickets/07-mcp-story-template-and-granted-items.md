# 07a: MCP Story & Affordances Template Resolution (PT-14)

**What to build:** In `src/server/mcp/executor.ts`, wrap `game_advance_story` (`lines[].text`, `nextActionHint`, `blockedBy.reason`) and `game_get_affordances` (`blockedBy.reason`) through `resolveNarrativeText` so zero `{{...}}` template tags leak to agents.
**Blocked by:** `01-noun-template-resolver-helper`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Existing MCP `ok` / `err` JSON shapes
**Size budget:** <= 12 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given character completes `act_10000_02`, When `game_advance_story` returns `nextActionHint` or `act_10000_03` blocks with `EVENT_LOCK_UNMET`, Then neither string contains `'{{'`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Removing `resolveNarrativeText` wrapper on `nextActionHint` or `blockedBy.reason` must turn tests red.
