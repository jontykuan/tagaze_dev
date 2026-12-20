# 22: MCP Mailbox Read & Attachment Claim Wireup

**What to build:** Expose existing `mailboxEngine` and 8 seeded mail templates (`ML00001`–`ML00008`, `mail_stir_awakening`, etc.) via MCP:
1. `game_read_mail` (read-only): lists character's inbox mails from `D1Store` (id, title, sender, isRead, hasAttachments, createdAt) or reads a single mail body by `mailId` (marking read when called by Muse; read-only for Owner).
2. `game_claim_mail` (Muse write): claims unclaimed attachments (silver/items) from a mail once (idempotent flag `claimed: true`, rejecting double claim with `MAIL_ALREADY_CLAIMED`).
3. Surface `unreadMailCount` in `game_look` so agents notice newly delivered mails (e.g. `ML00003` guild congratulations, `mail_stir_awakening`).
4. Register in `ALL_MCP_TOOL_SCHEMAS` and `OWNER_FORBIDDEN_WRITE_TOOLS`, updating tool-count tests.

**Blocked by:** None
**Target files:** `src/server/db/d1Store.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/types.test.ts`, `src/server/mcp/toolRegistry.test.ts`, `src/server/mcp/jsonRpc.test.ts`, `src/server/mcp/mcpRoute.test.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** New MCP tools `game_read_mail`, `game_claim_mail`; `game_look` field `unreadMailCount`
**Size budget:** <= 50 LOC production changes

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character completed `act_10000_05` and received `ML00003`, When calling `game_read_mail({})`, Then `ML00003` appears in the returned list.
- [ ] Given an unread mail with attachments, When Muse calls `game_claim_mail({ mailId })` twice, Then first call grants attachments and second call returns `MAIL_ALREADY_CLAIMED`.
- [ ] Given an owner token, When calling `game_claim_mail`, Then response returns `PERMISSION_DENIED`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
