# 03: Server Graceful Shutdown & Drain Gate

**What to build:** In `src/server/index.ts`, add a graceful draining state and shutdown handler. When server is draining, new operational requests receive HTTP 503 while existing connections finish.
**Blocked by:** 02-fastify-version-handshake-and-health-endpoint
**Target files:** `src/server/index.ts`, `src/server/graceful_shutdown.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given server in normal state, When requests arrive, Then processes normally.
- [ ] Given server set to draining state, When operational requests arrive, Then responds with HTTP 503 `SERVICE_DRAINING`.
- [ ] Given server set to draining state, When `/api/health` arrives, Then reports `{ status: 'draining' }`.

## Deterministic Verification
- Unit test path: `src/server/graceful_shutdown.test.ts`
- Mutation target: `src/server/index.ts`
