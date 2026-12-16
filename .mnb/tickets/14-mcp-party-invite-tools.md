# 14: MCP Party Invite & Respond Tools with Cooldown + Alt Guard (PT-18, PT-20)

**What to build:** Register `game_invite_party` (`{ partyId, characterId, position? }`) and `game_respond_party_invite` (`{ partyId, decision: 'accept' | 'reject' }`) in `ALL_MCP_TOOL_SCHEMAS` and `OWNER_FORBIDDEN_WRITE_TOOLS` (`src/server/mcp/types.ts`, tool count `20 -> 22`, avoiding `/會得到|將獲得|必定掉落|保證成功/` in descriptions; update count assertions in `types.test.ts`, `toolRegistry.test.ts`, `jsonRpc.test.ts`, `mcpRoute.test.ts`). In `src/server/mcp/executor.ts`: `game_invite_party` verifies leader-only, `party.status === 'recruiting'` (`PARTY_NOT_RECRUITING`), `canSendPartyInvite` cooldown (`INVITE_COOLDOWN`), and non-empty `ownerA === ownerB` alt guard (`SAME_OWNER_ALT_FORBIDDEN`); `game_respond_party_invite` verifies invitee exists in `party.pendingInvites` (`INVITE_NOT_FOUND`), `party.status === 'recruiting'` (`PARTY_NOT_RECRUITING`), `party.members.length < (party.rule.maxMembers ?? 8)` (`PARTY_FULL`), re-checks `SAME_OWNER_ALT_FORBIDDEN`, adds to `party.members` on `'accept'` and removes invite on `'accept'`/`'reject'`.
**Blocked by:** `13-mcp-party-invite-and-alt-guard`
**Target files:** `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/types.test.ts`, `src/server/mcp/toolRegistry.test.ts`, `src/server/mcp/jsonRpc.test.ts`, `src/server/mcp/mcpRoute.test.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Tool schemas for `game_invite_party` & `game_respond_party_invite`; error codes `INVITE_COOLDOWN`, `SAME_OWNER_ALT_FORBIDDEN`, `INVITE_NOT_FOUND`, `PARTY_NOT_RECRUITING`, `PARTY_FULL`
**Size budget:** <= 20 LOC (per handler)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given leader invites `c2` via `game_invite_party`, When leader immediately re-invites `c2`, Then response returns `isError: true` with `error: 'INVITE_COOLDOWN'`.
- [ ] Given `c2` has pending invite, When `c2` calls `game_respond_party_invite({ partyId, decision: 'accept' })`, Then `c2` joins `party.members` and invite is removed.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Allowing non-invitee to accept or bypassing `INVITE_COOLDOWN` must turn tests red.
