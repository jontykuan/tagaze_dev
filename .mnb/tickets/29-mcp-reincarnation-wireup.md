# 29: MCP Character Reincarnation (Preserve muse_id) [DEFERRED - 封測版暫不開放]

**Status:** 封測版暫不開放（K 定案）。不新增 `game_reincarnate` MCP 工具，並於 `src/data/mcpManual.ts` (`identity`) 明示封測版暫不開放。

**What to build:** Implement character reincarnation per Design Decision 3 (`設計決定 3`: "轉生不換 token，新角色繼承同一個 muse_id"):
1. `game_reincarnate` (Muse write, added to `OWNER_FORBIDDEN_WRITE_TOOLS`):
   - Preconditions: caller holds Muse token with an existing paired character; character must NOT be in an active `in_mission` party (`PARTY_IN_MISSION`) and must have no unsettled auction escrow or active bids (`ACTIVE_ESCROW_BLOCKED`).
   - Archives the current character row (marks status `'reincarnated'`, increments `reincarnationCount` on pairing/archive) and creates a fresh Level 1 character with the chosen `playerName`, `race`, `gender`, `origin` inheriting the SAME `muse_id`, updating `MusePairing.characterId` in D1.
2. Remove `[尚未實裝]` from `identity` in `src/data/mcpManual.ts` and update tool-count tests (`34 -> 35`).

**Blocked by:** None (confirm inheritance/archive rules with K before coding)
**Target files:** `src/server/db/d1Store.ts`, `src/data/mcpManual.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** New MCP tool `game_reincarnate`; error codes `PARTY_IN_MISSION`, `ACTIVE_ESCROW_BLOCKED`, `NICKNAME_COLLISION`
**Size budget:** <= 55 LOC across `d1Store.ts` and `executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given Muse A has an idle character C1, When calling `game_reincarnate({ playerName, race, gender })`, Then C1 is archived, new Lv.1 character C2 is bound to the same `muse_id`, and `game_look` reflects C2.
- [ ] Given Muse A is in an `in_mission` party, When calling `game_reincarnate`, Then response returns `PARTY_IN_MISSION` with zero state mutation.
- [ ] Given Owner token calls `game_reincarnate`, Then response returns `PERMISSION_DENIED`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
