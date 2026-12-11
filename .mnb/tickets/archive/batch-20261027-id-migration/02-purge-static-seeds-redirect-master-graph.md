# 02: Purge Static Seeds and Redirect Master Object Graph

**What to build:** Eliminate duplicate zombie static seed files in `src/server/db/seeds/static/` and rewire `src/server/db/masterObjectGraph.ts` to source directly from the canonical Data Tier (`src/data/` via `src/server/db/gameData.ts`).
**Blocked by:** 01
**Target files:**
- `src/server/db/masterObjectGraph.ts`
- `src/server/db/masterObjectGraph.test.ts`
- `src/server/db/seeds/static/` (to be deleted)
**Size budget:** Wide refactor (purge obsolete static files, update masterObjectGraph mapping)

## Acceptance Criteria
- [ ] Given `MasterObjectGraph.initialize()`, When executed, Then it populates regions, towns, facilities, and NPCs directly from `SEEDED_REGIONS`, `SEEDED_TOWNS`, `SEEDED_FACILITIES`, and `SEEDED_ITEMS`.
- [ ] Given the codebase, When searching for imports of `src/server/db/seeds/static/*`, Then zero files import from this deprecated path.
- [ ] Given `vitest run src/server/db/masterObjectGraph.test.ts`, When tests run, Then all graph integrity checks pass without error.

## Deterministic Verification
- Unit test path: `src/server/db/masterObjectGraph.test.ts`
- Mutation target: `src/server/db/masterObjectGraph.ts`
