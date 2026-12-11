# 03: Migrate Geography, Towns, Facilities, and NPCs

**What to build:** Upgrade towns (`TW01001 ~ TW01005`), facilities (`FC00101 ~ FC00111`), and NPCs (`NP05001 ~ NP05023`) to canonical 2-letter + 5-digit primary IDs. Remove all legacy slug strings from primary keys.
**Blocked by:** 02
**Target files:**
- `src/data/regionsAndTowns.ts`
- `src/data/facilitiesAndNpcs.ts`
- `src/data/facilitiesAndNpcs.test.ts` (if exists or related unit tests)
- Facility & NPC presenter components and helpers
**Size budget:** Wide refactor (data migration + callers)

## Acceptance Criteria
- [ ] Given `SEEDED_TOWNS`, When inspected, Then every town `id` matches `^TW\d{5}$` (e.g. `TW01001`, `TW01003`, `TW01004`, `TW01005`).
- [ ] Given `SEEDED_FACILITIES`, When inspected, Then every facility `id` matches `^FC\d{5}$` (e.g. `FC00101 ~ FC00111`).
- [ ] Given all NPCs across facilities, When inspected, Then every NPC `id` matches `^NP\d{5}$` (e.g. `NP05001 ~ NP05023`).
- [ ] Given callers querying facilities by NPC or district, When executed, Then queries succeed using canonical IDs.

## Deterministic Verification
- Unit test path: `src/data/data_tier.test.ts`, `src/mobile/components/terminal/ComponentSmoke.test.tsx`
- Mutation target: `src/data/regionsAndTowns.ts`, `src/data/facilitiesAndNpcs.ts`
