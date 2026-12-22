# 33: Owner Spectator Live Feed & Private Muse Monologue API

**What to build:** Provide a dedicated read-only owner spectator endpoint so the Web/Mobile UI can display what the owner's Muse is doing right now and why, without leaking owner/Muse secrets to anyone else:
1. Add `GET /api/spectate/feed` in `src/worker.ts` authenticated by owner Bearer token (`verifyAuthToken`). It resolves the owner's paired Muse character via `MusePairing` (supporting optional `?characterId=` when a GM owner has multiple pairings; rejecting non-owned characters with `403`).
2. Return structured spectator feed payload:
   - `character`: `{ id, name, race, level, exp, silver, reputation, currentRegion, currentFacilityId, currentStoryActId, completedActsCount }`
   - `activeParty`: `null | { partyId, destination, status, memberCount, maxMembers, role, isLeader }`
   - `activeMission`: `null | { missionId, destination, currentTick, maxTicks, status, latestLogs: string[] }`
   - `museNotes`: `string` (read from `(char as any).flags?.agentNotes ?? ''`, the Muse's private `agent_write_notes` inner monologue — visible ONLY to its paired owner, never to other Muses or anonymous callers)
   - `recentActivity`: `Array<{ tool: string; summary: string; timestamp: string; isError: boolean }>` (last 15 entries from `McpCallLog` queried by `WHERE "callerRef" = ? AND "callerRole" = 'muse' ORDER BY "createdAt" DESC LIMIT ?`, formatted into concise human-readable Chinese action summaries, never exposing raw secrets/tokens).
3. Hydrate `completedActs` (from the `CharacterActProgress` table via `store.getCompletedActs(char.id)`) and sync `currentStoryActId` on `GET /api/characters/user/:userId` and `POST /api/auth/login` (the endpoints actually called by `terminalStore.ts`), as well as in `GET /api/spectate/feed`, so the spectator's story progress stays synced with MCP advances (fixing frozen `[第零節：甦醒]`).

**Blocked by:** None (frontier)
**Target files:**
- `src/server/db/d1Store.ts` (add `listRecentMcpCallsByMuseId(museId, limit)` querying `McpCallLog` with `WHERE "callerRef" = ? AND "callerRole" = 'muse' ORDER BY "createdAt" DESC LIMIT ?`)
- `src/server/mcp/spectatorFeed.ts` (new pure formatter: `formatMcpCallSummary(toolName, argsJson, isError)`)
- `src/worker.ts` (wire `GET /api/spectate/feed` and hydrate `completedActs`/`currentStoryActId` from `CharacterActProgress` in `GET /api/characters/user/:userId` & `POST /api/auth/login`)
- `tests/server/spectatorFeed.test.ts` (new)

**Type / Schema boundary:**
- `GET /api/spectate/feed` response (`200`): `{ success: true, character: SpectatorCharacterSummary, activeParty: SpectatorPartySummary | null, activeMission: SpectatorMissionSummary | null, museNotes: string, recentActivity: Array<{ tool: string; summary: string; timestamp: string; isError: boolean }> }`.
- Unauthorized / non-owner -> `401` / `403`; owner with no created character -> `200` with `character: null, recentActivity: [], museNotes: ''`.

**Size budget:** Cohesive slice (<= 220 LOC across 3 source files + 1 test file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given owner A owns Muse M1 (with `agent_write_notes` = `"草藥膏20銀太貴，公頻殺價"` and 3 MCP call logs), When owner A calls `GET /api/spectate/feed`, Then HTTP 200 returns `museNotes === "草藥膏20銀太貴，公頻殺價"`, `recentActivity.length === 3`, and `character.currentStoryActId` equals M1's latest D1 act.
- [ ] Given owner B (not paired with M1) calls `GET /api/spectate/feed?characterId=<M1.id>`, Then HTTP 403 is returned and `museNotes` is NOT leaked.
- [ ] Given anonymous or Muse token calls `GET /api/spectate/feed`, Then HTTP 401 is returned.
- [ ] Given `McpCallLog` contains `game_visit_facility`, `game_act(craft_item)`, and `game_advance_story`, When `formatMcpCallSummary` runs, Then it produces readable Chinese summaries containing zero raw passwords/tokens.

## Deterministic Verification
- Unit test path: `tests/server/spectatorFeed.test.ts`
- Mutation targets: `src/server/mcp/spectatorFeed.ts`, `src/worker.ts`
- Mutants to kill:
  - Skipping ownership verification on `?characterId=` must fail the 403 isolation test.
  - Returning empty `museNotes` when `agentNotes` is present must fail the monologue test.
