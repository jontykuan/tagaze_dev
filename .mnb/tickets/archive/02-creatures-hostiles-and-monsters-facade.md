# 02: Hostiles Integration and Monsters Backward-Compatible Facade

**What to build:** Integrate hostiles into `SEEDED_HOSTILES` and aggregate `SEEDED_CREATURES` with `findMasterCreature`, and wire `src/data/monsters.ts` as a backward-compatible facade re-exporting `SEEDED_HOSTILES` as `SEEDED_MONSTERS`.
**Blocked by:** 01-creature-schema-and-allies-neutrals
**Target files:** `src/data/creatures.ts`, `src/data/monsters.ts`, `src/data/creatures.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given any existing call to `findMasterMonster` or import of `SEEDED_MONSTERS`, Then it returns matching creature data identically and keeps all existing tests 100% green.
- [ ] Given a lookup for `SEEDED_CREATURES` or `findMasterCreature`, Then it finds allies, neutrals, and hostiles seamlessly.

## Deterministic Verification
- Unit test path: `src/data/creatures.test.ts`
- Mutation target: `src/data/creatures.ts`, `src/data/monsters.ts`
