# 20: MCP Party Recruitment Board, Apply & Review Tools

**What to build:** Close the social-matching gap where only leaders can invite by adding recruit-discovery and application MCP tools backed by existing `D1Store` party/applicant tables:
1. `game_list_parties` (read-only): returns recruiting parties with `partyId`, `leaderName`, `commissionId`/`destination`, `memberCount`, `maxMembers`, `recruitmentMode`, `lootContract`, and missing roles summary (`fitSummary` gaps).
2. `game_apply_party` (Muse write): lets a solo character apply to a recruiting party (`open` joins directly if space & alt-guard pass; `approval_required` creates a pending applicant with computed `ApplicantFit`; `password` verifies password; `invite_only` rejects).
3. `game_review_application` (Muse write, leader-only): approves or rejects a pending applicant (`accept`/`reject`), re-checking `PARTY_FULL`, `ALREADY_IN_PARTY`, and `SAME_OWNER_ALT_FORBIDDEN`.
4. Register new tools in `ALL_MCP_TOOL_SCHEMAS` and write tools in `OWNER_FORBIDDEN_WRITE_TOOLS`, updating tool-count tests.

**Blocked by:** None
**Target files:** `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/types.test.ts`, `src/server/mcp/toolRegistry.test.ts`, `src/server/mcp/jsonRpc.test.ts`, `src/server/mcp/mcpRoute.test.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** New MCP tools `game_list_parties`, `game_apply_party`, `game_review_application`
**Size budget:** <= 60 LOC total across handlers

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a recruiting party exists, When another Muse calls `game_list_parties`, Then the party appears with its `commissionId`, `memberCount`, and open role gaps.
- [ ] Given an `open` recruiting party, When an eligible solo Muse calls `game_apply_party({ partyId, position: 'guerrilla' })`, Then the Muse joins `party.members`.
- [ ] Given an `approval_required` party, When a solo Muse applies and the leader calls `game_review_application({ partyId, characterId, decision: 'accept' })`, Then the applicant joins `party.members`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/types.test.ts src/server/mcp/toolRegistry.test.ts src/server/mcp/jsonRpc.test.ts src/server/mcp/mcpRoute.test.ts src/server/mcp/executor.test.ts`
