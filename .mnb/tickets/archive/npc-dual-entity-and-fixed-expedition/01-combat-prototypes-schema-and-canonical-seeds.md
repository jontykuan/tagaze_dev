# 01: Combat NPC Prototypes Schema and Canonical Seeds

**What to build:** Create `src/data/combatPrototypes.ts` defining `CombatNpcPrototype` schema and initial canonical combat prototypes (`CH50011` Hiruru, `CH50051` Foca, `CH10010` Bobo, `CH10020` Andam, `CH10030` Pafuladi, `CH10040` Adela, `CH10050` Gailerwuzha).
**Blocked by:** None (frontier)
**Target files:** `src/data/combatPrototypes.ts`, `src/data/index.ts`
**Size budget:** <= 40 LOC

## Acceptance Criteria
- [ ] Given a character base ID (e.g., `5001` or `hiruru`), When querying `findCombatNpcPrototype(id)`, Then it returns the canonical combat prototype with fixed attributes, role, level, position, and skills.
- [ ] Given all seeded combat prototypes, When verified, Then every prototype ID matches `^CH\d{5}$` (2 prefix + 4 base + 1 variant).

## Deterministic Verification
- Unit test path: `src/data/combatPrototypes.test.ts`
