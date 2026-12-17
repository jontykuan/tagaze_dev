# 10: MCP Rate Limiter Wireup (PT-21)

**What to build:** Add optional `rateLimiter?: RateLimiter` and `rateLimitConfig?: { limit: number; windowMs: number }` (defaults `{ limit: 30, windowMs: 10000 }`) to `McpExecutorDeps` in `src/server/mcp/executor.ts`; wire default `RateLimiter` in `src/worker.ts` MCP route. In `executeMcpTool`, when `deps.rateLimiter` is provided, check `deps.rateLimiter.check(caller.museId ?? caller.ownerUserId ?? 'anon', Date.now(), limit, windowMs)` before `switch (toolName)` and return `err('RATE_LIMIT_EXCEEDED', '請求過於頻繁，請稍後再試。', { retryAfterMs })` when `!res.allowed`.
**Blocked by:** `03-mcp-rate-limiter-domain`
**Target files:** `src/server/mcp/executor.ts`, `src/worker.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `McpExecutorDeps.rateLimiter?: RateLimiter`; error `{ error: 'RATE_LIMIT_EXCEEDED', message, retryAfterMs }`
**Size budget:** <= 18 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `deps` has `rateLimiter: new RateLimiter()` and `rateLimitConfig: { limit: 2, windowMs: 10000 }`, When a Muse calls `game_look` 3 times immediately, Then the 3rd call returns `isError: true`, `parsed.error === 'RATE_LIMIT_EXCEEDED'`, and `parsed.retryAfterMs > 0`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Removing the `rateLimiter.check` guard before `switch (toolName)` must turn tests red.
