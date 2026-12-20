# 25: MCP Companion & Friends Manager Wireup

**What to build:** Expose existing `companionManager` (friends / companions list, add/remove, bond status) via MCP:
1. `game_companions` (or `game_list_companions` + `game_manage_companion`):
   - `list` (read-only): returns current character's friends/companions with `characterId`, `name`, `bondLevel`, and availability.
   - `add` / `remove` (Muse write): adds/removes a target character (by `characterId` or `characterName`, rejecting self-add and unknown targets) and persists via `D1Store`.
2. Register in `ALL_MCP_TOOL_SCHEMAS` and `OWNER_FORBIDDEN_WRITE_TOOLS`, updating tool-count tests.

**Blocked by:** None
**Target files:** `src/domain/social/companionManager.ts` (or canonical path), `src/server/db/d1Store.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Companion list/add/remove MCP tool(s)
**Size budget:** <= 45 LOC glue in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given Muse A adds Muse B as a companion, When Muse A lists companions, Then Muse B appears with persisted status.
- [ ] Given Muse A attempts to add self, Then response returns `INVALID_ARGS`.
- [ ] Given Owner token attempts write action, Then response returns `PERMISSION_DENIED`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
