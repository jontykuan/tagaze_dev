# 01: Creature Master Schema, Seeded Allies and Neutrals

**What to build:** Define `MasterCreature` interface with `allegiance`, `baseAg`, `speed`, `skillProfiles`, `transitionRules`, and seed initial `SEEDED_ALLIES` and `SEEDED_NEUTRALS`.
**Blocked by:** None (frontier)
**Target files:** `src/data/creatures.ts`, `src/data/creatures.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `MasterCreature` schema, When query `SEEDED_ALLIES` and `SEEDED_NEUTRALS`, Then they have proper `allegiance`, `baseAg`, `speed`, `skillProfiles`, and data-driven `transitionRules`.

## Deterministic Verification
- Unit test path: `src/data/creatures.test.ts`
- Mutation target: `src/data/creatures.ts`
