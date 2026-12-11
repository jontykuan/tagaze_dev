# 05: AI Guidance Active Objective Resolution

**What to build:** In `contextExtractor.ts`, expose `activeObjective` reflecting the current blocking prompt of `eventLock`, parsed through `compileNounTemplate` for noun consistency.
**Blocked by:** 02-noun-compiler-pipeline
**Target files:** `src/mobile/webmcp/contextExtractor.ts`, `src/mobile/webmcp/contextExtractor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a game state with active event lock on `act_00` node 1 (`'{{npc:hiruru}}'` prompt), When extracting sensory context, Then `context.activeObjective` contains `'希魯魯'`.
- [ ] Given a game state with no pending event locks, When extracting sensory context, Then `context.activeObjective` is null or empty string.

## Deterministic Verification
- Unit test path: `src/mobile/webmcp/contextExtractor.test.ts`
- Mutation target: `src/mobile/webmcp/contextExtractor.ts`
