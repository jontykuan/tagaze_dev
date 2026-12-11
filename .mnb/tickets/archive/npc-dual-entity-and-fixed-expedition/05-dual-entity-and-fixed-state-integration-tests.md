# 05: Dual Entity and Fixed State Integration Tests

**What to build:** Add comprehensive integration tests in `src/domain/mission/fixedNpcState.test.ts` to assert that NPC and Companion party members run through consecutive missions with 100% invariant starting and ending attributes.
**Blocked by:** `02`, `04`
**Target files:** `src/domain/mission/fixedNpcState.test.ts`
**Size budget:** <= 50 LOC

## Acceptance Criteria
- [ ] Given 5 consecutive expeditions with Hiruru and Bobo Miller, When inspecting their attributes before and after each expedition, Then their stats, level, and skills are identical in every run.
- [ ] Given all NPC IDs in `SEEDED_NPCS` and `SEEDED_FRIENDS`, When validated, Then their IDs conform to the 2+4+1 schema with correct base IDs and variant indices.

## Deterministic Verification
- Unit test path: `src/domain/mission/fixedNpcState.test.ts`
