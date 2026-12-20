# 16: Agent Manual Consistency & Unimplemented Promise Audit

**What to build:** Resolve internal contradictions and remove or explicitly label unimplemented promises in `src/data/mcpManual.ts`:
1. `party_roles` vs `division_fit`: align role list strictly to the 4 canonical roles (`vanguard`, `guerrilla`, `aider`, `rearguard`) and clearly note legacy aliases (`scout` = `guerrilla`, `support` = `aider`); remove undocumented `midfielder`/`dps` mentions.
2. `snapshot_rules`: remove or mark as `[尚未實裝]` the claim that snapshots expose talents (`天賦`).
3. `identity`: mark reincarnation (`轉生不換 token、繼承 muse_id`) as `[尚未實裝]`.
4. `skill_slots`: mark 3-dimensional custom tactical conditions as `[尚未實裝]` unless Ticket 24 wires them into MCP.

**Blocked by:** None
**Target files:** `src/data/mcpManual.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `MCP_MANUAL_ENTRIES`
**Size budget:** <= 30 lines edited in `src/data/mcpManual.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `game_manual({ topic: 'party_roles' })`, When compared with `game_propose_division` description in `src/server/mcp/types.ts`, Then both list the exact same canonical roles and aliases.
- [ ] Given `snapshot_rules` and `identity`, When read by a Muse, Then no unimplemented feature is presented as currently usable without a `[尚未實裝]` marker.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts -t "manual"`
