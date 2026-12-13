# 05: Explicit Facility Legacy ID Mapping (pigeon_hideout -> FC00111)

**What to build:** Declare `legacyId?: string` explicitly on `MasterFacility` in `src/data/facilitiesAndNpcs.ts` for all 7 `FC*` legacy slugs (`FC00101: 'infirmary'`, `FC00102: 'tavern'`, `FC00103: 'blacksmith'`, `FC00104: 'training_ground'`, `FC00107: 'noble_mansion'`, `FC00108: 'sanctuary'`, `FC00111: 'pigeon_hideout'`) and replace `FACILITY_SLUG_MAP` in `src/server/mcp/executor.ts` with a data-driven lookup (PR #2 Gap 11).
**Blocked by:** None (frontier)
**Target files:** `src/data/facilitiesAndNpcs.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `MasterFacility.legacyId?: string`; lookup resolves `f.id === input || f.legacyId === input` against `SEEDED_FACILITIES`.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_FACILITIES`, When inspected, Then `FC00101`..`FC00104`, `FC00107`, `FC00108`, and `FC00111` carry their exact `legacyId` values (`'infirmary'`, `'tavern'`, `'blacksmith'`, `'training_ground'`, `'noble_mansion'`, `'sanctuary'`, `'pigeon_hideout'`).
- [ ] Given `game_visit_facility` called with `facilityId: 'pigeon_hideout'`, When `executor.ts` resolves the target facility from `SEEDED_FACILITIES`, Then it resolves to `id: 'FC00111'` without using a hardcoded `FACILITY_SLUG_MAP` in `executor.ts`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/data/facilitiesAndNpcs.ts`, `src/server/mcp/executor.ts`
- Mutants to kill:
  - Removing `legacyId: 'pigeon_hideout'` from `FC00111` must cause `game_visit_facility('pigeon_hideout')` to fail resolution.
  - Returning `FACILITY_NOT_FOUND` for `'pigeon_hideout'` must fail the test.
