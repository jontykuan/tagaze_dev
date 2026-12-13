# 09a: Migrate Surviving Incidents to Pure Map IDs (incl. Oasis Split)

**What to build:** Migrate `applicableRegions` on all surviving `CANONICAL_INCIDENTS` and legacy `inc_extra_vein`/`inc_beast_pack` in `src/data/incidents.ts` to pure map IDs (`ankala_plains`, `ankala_sewers`, `mist_forest`, `timeyara_desert`, `sios_oasis`), purging all `TW01001`..`TW01005`, `region_plains`, `region_forest`, `region_desert`, `region_sewers`, and `region_outskirts` strings (retaining `region_mines` only on untriggerable `IN00026`/`IN00028`). Apply K's oasis decision: `IN00005` -> `['timeyara_desert']`; `IN00006`, `IN00007`, `IN00016`, `IN00020` -> `['timeyara_desert', 'sios_oasis']`. Update `src/server/engine/incidentTrigger.test.ts:18` from `'region_sewers'` to `'ankala_sewers'`.
**Blocked by:** `07-purge-rescue-hazard-incidents`, `08-commission-types-array-expand`
**Target files:** `src/data/incidents.ts`, `src/server/engine/incidentTrigger.test.ts`, `tests/domain/incidentDataIntegrity.test.ts`
**Type / Schema boundary:** Region mapping: `TW01001`/`region_plains`/`region_outskirts` -> `ankala_plains`; `TW01005`/`region_sewers` -> `ankala_sewers`; `TW01004`/`region_forest` -> `mist_forest`; `TW01003`/`region_desert` -> `timeyara_desert` (+ `sios_oasis` on `IN00006`, `IN00007`, `IN00016`, `IN00020` only).
**Size budget:** <= 20 LOC (string-literal array replacements across existing seed entries)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_INCIDENTS`, When inspected for legacy region strings (`TW01001`..`TW01005`, `region_plains`, `region_forest`, `region_desert`, `region_sewers`, `region_outskirts`), Then count equals `0`.
- [ ] Given `IN00005.applicableRegions`, When inspected, Then it deep-equals `['timeyara_desert']`; Given `IN00006`, `IN00007`, `IN00016`, `IN00020`, When inspected, Then each `applicableRegions` deep-equals `['timeyara_desert', 'sios_oasis']`.

## Deterministic Verification
- Unit test path: `tests/domain/incidentDataIntegrity.test.ts`, `src/server/engine/incidentTrigger.test.ts`
- Mutation target: `src/data/incidents.ts`
- Mutants to kill:
  - Leaving `'TW01005'` or `'TW01002'` or `'region_outskirts'` in any incident's `applicableRegions` must fail the zero-legacy-string check.
  - Adding `'sios_oasis'` to `IN00005` must fail the `IN00005` deep-equal `['timeyara_desert']` check.
