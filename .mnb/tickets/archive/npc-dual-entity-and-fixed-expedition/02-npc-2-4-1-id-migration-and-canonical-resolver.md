# 02: NPC 2+4+1 ID Standard and Canonical Resolver

**What to build:** Update `src/data/facilitiesAndNpcs.ts` to assign canonical 2+4+1 IDs (`NP50010`, `NP50020`, `NP50050`...) to all seeded NPCs while providing `resolveCanonicalNpcId()` with backward-compatible alias fallback.
**Blocked by:** `01`
**Target files:** `src/data/facilitiesAndNpcs.ts`, `src/domain/world/constants.ts`
**Size budget:** <= 30 LOC

## Acceptance Criteria
- [ ] Given a legacy NPC ID (e.g., `NP05001`), numeric ID (`5001`), or string key (`hiruru`), When passing into `resolveCanonicalNpcId()`, Then it returns `NP50010`.
- [ ] Given `SEEDED_NPCS`, When inspecting all NPC IDs, Then all primary IDs follow `^NP\d{5}$` (2 prefix + 4 base numeric + 1 variant).

## Deterministic Verification
- Unit test path: `src/data/nounDataAggregator.test.ts`
