# 03: Sliding-Window Rate Limiter Domain Module (PT-21)

**What to build:** Pure in-memory sliding-window `RateLimiter` class with `check(key: string, nowMs: number, limit: number, windowMs: number): { allowed: boolean; remaining: number; retryAfterMs: number }`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/security/rateLimiter.ts`, `src/domain/security/rateLimiter.test.ts`
**Type / Schema boundary:** `RateLimitResult { allowed: boolean; remaining: number; retryAfterMs: number }`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `limit = 3`, `windowMs = 1000`, When `check("k1", 100, 3, 1000)` is called 3 times, Then all 3 return `allowed: true` with `remaining` `2, 1, 0`; the 4th call at `nowMs = 200` returns `{ allowed: false, remaining: 0, retryAfterMs: 900 }`.
- [ ] Given the same limiter, When called at `nowMs = 1101`, Then `allowed` is `true` again.

## Deterministic Verification
- Unit test path: `src/domain/security/rateLimiter.test.ts`
- Mutation target: `src/domain/security/rateLimiter.ts`
- Mutants to kill:
  - Flipping `>=` to `>` on count comparison or omitting expired timestamp eviction must turn tests red.
