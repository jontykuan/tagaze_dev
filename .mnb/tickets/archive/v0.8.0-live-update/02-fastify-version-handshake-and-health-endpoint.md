# 02: Fastify Version Handshake & Health Endpoint

**What to build:** Expose `/api/version` and update `/api/health` with version metadata. Add preHandler hook evaluating `X-Client-Version` & `X-Data-Version` using `evaluateVersionCompatibility`, returning 426 for HARD_UPDATE and setting response header for SOFT_UPDATE.
**Blocked by:** 01-version-metadata-and-compatibility-evaluator
**Target files:** `src/server/index.ts`, `src/server/version_handshake.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a GET request to `/api/version`, When executed, Then returns `{ appVersion: '0.8.0', dataVersion: '20261029.01', status: 'ok' }`.
- [ ] Given a request with `X-Client-Version: 0.7.0`, When processed, Then responds with HTTP 426 and payload `{ error: 'UPGRADE_REQUIRED', requiredVersion: '0.8.0' }`.
- [ ] Given a request with no version headers, When processed, Then succeeds normally without 426.
- [ ] Given a request with outdated `X-Data-Version`, When processed, Then succeeds with header `X-Data-Update-Notice: DATA_OUTDATED`.

## Deterministic Verification
- Unit test path: `src/server/version_handshake.test.ts`
- Mutation target: `src/server/index.ts`
