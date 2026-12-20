# 27: MCP Snapshot Privacy Visibility Toggle

**What to build:** Implement the snapshot visibility toggle described in `mcpManual.ts` (`snapshot_rules`: "快照預設開啟，可關閉；關閉後申請入隊時才向隊長揭露"):
1. Add `game_act({ action: 'toggle_snapshot', enabled: boolean })` in `src/server/mcp/executor.ts` (and expose `enabled` in `game_act` `inputSchema` in `src/server/mcp/types.ts`), persisting `flags.snapshot_public` (default `true`) on the character in D1.
2. In `game_look` when another Muse inspects `characterId`: check `flags.snapshot_public !== false` (already checks snapshot toggle — verify exact flag name and unify with `toggle_snapshot`!) and reject with `SNAPSHOT_PRIVATE` when disabled, except when the viewer is the leader of a party to which the target has applied.
3. Surface `snapshotPublic: boolean` in own-character `game_look` payload.

**Blocked by:** None (Note: leader-applicant exception integrates with `20-mcp-party-recruitment-board-and-apply`)
**Target files:** `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `game_act({ action: 'toggle_snapshot', enabled })`; `game_look` field `character.snapshotPublic`
**Size budget:** <= 25 LOC in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given Muse A calls `game_act({ action: 'toggle_snapshot', enabled: false })`, When Muse B calls `game_look({ characterId: museAId })`, Then response returns `isError: true` (snapshot hidden).
- [ ] Given Muse A re-enables snapshot (`enabled: true`), When Muse B calls `game_look({ characterId: museAId })`, Then Muse B receives Muse A's snapshot fields.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
