# 07: Purge RESCUE & HAZARD Incidents and Mark Mine Untriggerables

**What to build:** Hard-delete all `RESCUE` (`IN00003`, `IN00010`, `IN00015`, `IN00019`, `IN00022`, `IN00027`, `inc_wounded_scout`) and `HAZARD` / environmental (`IN00008`, `IN00012`, `IN00018`, `IN00024`, `IN00030`, `inc_toxic_bog`) incidents from `src/data/incidents.ts`; align surviving legacy prototypes `inc_extra_vein` -> `archetype: 'DISCOVERY'` and `inc_beast_pack` -> `archetype: 'AMBUSH'`; narrow `IncidentArchetype` in `src/domain/event/types.ts` to `'AMBUSH' | 'DISCOVERY'`; add `untriggerableReason` to mine incidents `IN00026` and `IN00028`; and update `incidentEngine.ts:53` plus affected test files.
**Blocked by:** None (frontier)
**Target files:** `src/domain/event/types.ts`, `src/data/incidents.ts`, `src/domain/event/incidentEngine.ts`, `src/data/incidents.test.ts`, `src/domain/event/seededIncidents.test.ts`, `src/domain/event/incidentEngine.test.ts`, `tests/domain/incidentArchetypePurge.test.ts`
**Type / Schema boundary:** `IncidentArchetype = 'AMBUSH' | 'DISCOVERY'`; `MasterIncident.untriggerableReason?: string`; `incidentEngine.ts:53` checks `incident.archetype === 'AMBUSH'`.
**Size budget:** <= 20 LOC (type narrowing + engine line + metadata field; data entry deletions)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_INCIDENTS`, When inspected across all entries, Then `0` entries have `archetype` outside `['AMBUSH', 'DISCOVERY']`, and `IN00003`, `IN00008`, `IN00010`, `IN00012`, `IN00015`, `IN00018`, `IN00019`, `IN00022`, `IN00024`, `IN00027`, `IN00030`, `inc_wounded_scout`, `inc_toxic_bog` are absent while `inc_extra_vein` (`DISCOVERY`) and `inc_beast_pack` (`AMBUSH`) remain.
- [ ] Given `CANONICAL_INCIDENTS` entries `IN00026` and `IN00028`, When inspected, Then both exist and carry non-empty `untriggerableReason`.
- [ ] Given `src/data/incidents.test.ts`, `src/domain/event/seededIncidents.test.ts`, and `src/domain/event/incidentEngine.test.ts`, When `npx vitest run` executes on them, Then all assertions pass.

## Deterministic Verification
- Unit test path: `tests/domain/incidentArchetypePurge.test.ts`, `src/data/incidents.test.ts`, `src/domain/event/seededIncidents.test.ts`, `src/domain/event/incidentEngine.test.ts`
- Mutation target: `src/domain/event/types.ts`, `src/data/incidents.ts`, `src/domain/event/incidentEngine.ts`
- Mutants to kill:
  - Leaving `'RESCUE'` or `'HAZARD'` in `IncidentArchetype` or `SEEDED_INCIDENTS` must fail the zero-count assertion.
  - Deleting `IN00026` or `IN00028`, or omitting `untriggerableReason`, must fail the mine-retention assertion.
