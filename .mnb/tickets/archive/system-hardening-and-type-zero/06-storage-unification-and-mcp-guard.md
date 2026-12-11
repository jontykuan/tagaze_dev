# 06: Storage Unification and MCP Authorization Guard

**What to build:** Unify `fileDb` and `inMemoryDb` in `src/server/db/` so character persistence is synchronized across all routes; implement atomic write for `data/store.json` using `.tmp` and rename; fix `src/server/mcp/mcpRoute.ts` admin check to require verified credential instead of `.includes('admin')`; add `/mcp` 404 handler in `src/server/index.ts`.
**Blocked by:** 04, 05
**Target files:** `src/server/db/fileDb.ts`, `src/server/db/inMemoryDb.ts`, `src/server/mcp/mcpRoute.ts`, `src/server/index.ts`
**Size budget:** <= 20 LOC per module

## Acceptance Criteria
- [ ] Given a character created or saved via `auth.ts`, When querying via `mission.ts` or `CommandGateway`, Then the character is found without cross-database disparity.
- [ ] Given `fileDb.save()`, When writing JSON, Then atomic rename avoids file corruption.
- [ ] Given an MCP request with `Authorization: Bearer test_admin_hacker`, When role evaluator runs, Then admin privileges are NOT granted unless the token matches configured admin secret.
- [ ] Given an unknown route under `/mcp/*`, When requested, Then server returns 404 JSON response.

## Deterministic Verification
- Unit test path: `src/server/mcp/mcpRoute.test.ts`, `src/server/gameData.test.ts`
- Mutation target: `src/server/db/fileDb.ts`, `src/server/mcp/mcpRoute.ts`
