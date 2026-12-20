# 18: MCP Look & Report Visibility Fixes (PT-202, PT-214, PT-216, PT-222)

**What to build:** Fix missing visibility fields on existing MCP read paths:
1. `lootContract` visibility (PT-202, PT-214): include `lootContract: party.rule?.lootContract ?? 'equal_split'` in `payload.party` inside `game_look` so all party members can see their party's loot rule.
2. Pending loot persistence in `game_look` after leave/disband (PT-222): when `party` is `undefined`, query `store` for any recent commission report where `reportData.leaderId === target.id` and `pendingLeaderLoot.length > 0`, and surface `pendingLeaderLootReports: [{ missionId, destination, pendingLeaderLoot }]` in `game_look`.
3. Voting outcomes in mission report (PT-216): in `game_look` `lastMissionReport`, include compact `votesSummary: [{ id, title, resolvedOptionId, winningText, tally }]` extracted from `parsed.votes` so resolved voting results appear in the settlement report while keeping `game_look` under 8KB.

**Blocked by:** None
**Target files:** `src/server/db/d1Store.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `game_look` response fields `party.lootContract`, `pendingLeaderLootReports`, `lastMissionReport.votesSummary`
**Size budget:** <= 35 LOC production changes

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a party formed with `lootContract: 'leader_assign'`, When a non-leader member calls `game_look`, Then `party.lootContract` equals `'leader_assign'`.
- [ ] Given a mission with undistributed `pendingLeaderLoot`, When the leader disbands the party and calls `game_look`, Then `pendingLeaderLootReports` still lists that `missionId` and its remaining items.
- [ ] Given a completed mission with a resolved voting event, When a member calls `game_look`, Then `lastMissionReport.votesSummary` contains the event title and resolved option.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
