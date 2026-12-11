# 01: Token Pool Entities and Expel vs Defeat Filter

**What to build:** Define token entity models for 7 canonical pools (`blank`, `hostile`, `carcass`, `environment`, `mechanism`, `resource`, `protected`) and implement filter logic separating defeated hostiles (spawn carcass token) from expelled hostiles (no carcass token).
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/tokenPoolTypes.ts`, `src/domain/mission/tokenPoolTypes.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a hostile token with HP <= 0, When processed for removal, Then it is marked defeated, removed from hostile pool, and spawns a `carcass` token.
- [ ] Given a hostile token removed via expulsion/lure, When processed for removal, Then it is removed from hostile pool without spawning a `carcass` token.

## Deterministic Verification
- Unit test path: `src/domain/mission/tokenPoolTypes.test.ts`
- Mutation target: `src/domain/mission/tokenPoolTypes.ts`
