# 05: Client API Version Headers & Response Interceptor

**What to build:** Create `src/mobile/utils/versionHeaders.ts` providing standard request headers (`X-Client-Version`, `X-Data-Version`) and interceptor evaluating HTTP responses for 426 or soft update notices.
**Blocked by:** 01-version-metadata-and-compatibility-evaluator
**Target files:** `src/mobile/utils/versionHeaders.ts`, `src/mobile/utils/versionHeaders.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given default client environment, When `getClientVersionHeaders()` is called, Then returns headers with `0.8.0` and current data version.
- [ ] Given HTTP 426 response, When intercepted, Then returns `{ action: 'HARD_UPGRADE_PROMPT', requiredVersion: string }`.
- [ ] Given HTTP 200 response with `X-Data-Update-Notice`, When intercepted, Then returns `{ action: 'SOFT_DATA_SYNC' }`.
- [ ] Given standard HTTP 200 response, When intercepted, Then returns `{ action: 'NONE' }`.

## Deterministic Verification
- Unit test path: `src/mobile/utils/versionHeaders.test.ts`
- Mutation target: `src/mobile/utils/versionHeaders.ts`
