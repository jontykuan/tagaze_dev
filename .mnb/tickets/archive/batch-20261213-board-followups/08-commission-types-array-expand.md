# 08: Expand MasterCommission Types Array & Filter Intersection

**What to build:** Define `CommissionType = 'exploration' | 'gathering' | 'subjugation' | 'transport' | 'rescue'`, add `types?: CommissionType[]` and `allowRandomIncidents?: boolean` to `MasterCommission`, update `IncidentEvaluationContext` (`commissionTypes?: string[]`, `allowRandomIncidents?: boolean`) and `filterApplicableIncidents(incidents, regionId, commissionTypes: string | string[], allowRandomIncidents = true)` in `src/domain/event/incidentEngine.ts` to perform array intersection matching, and wire `commission.types` and `commission.allowRandomIncidents` in `src/server/engine/incidentTrigger.ts`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/event/types.ts`, `src/data/commissions.ts`, `src/domain/event/incidentEngine.ts`, `src/server/engine/incidentTrigger.ts`, `src/domain/event/incidentEngine.test.ts`, `tests/domain/incidentFilterIntersection.test.ts`
**Type / Schema boundary:** `CommissionType = 'exploration' | 'gathering' | 'subjugation' | 'transport' | 'rescue'`; `MasterCommission { types?: CommissionType[]; allowRandomIncidents?: boolean }`; `filterApplicableIncidents` accepts `string | string[]` and `allowRandomIncidents?: boolean` (backward-compatible with single string callers).
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a commission context with `allowRandomIncidents: false`, `regionId: 'ankala_sewers'`, and `commissionTypes: ['exploration']`, When `filterApplicableIncidents` or `evaluateIncidentTrigger` runs, Then returned candidates equal `[]`.
- [ ] Given `allowRandomIncidents: true`, `regionId: 'ankala_sewers'`, and `commissionTypes: ['gathering', 'subjugation']`, When `filterApplicableIncidents` runs against an incident with `applicableRegions: ['ankala_sewers']` and `applicableCommissionTypes: ['subjugation']`, Then that incident is included.
- [ ] Given `commissionTypes: ['gathering']` and an incident with `applicableCommissionTypes: ['transport']`, When `filterApplicableIncidents` runs, Then that incident is excluded.

## Deterministic Verification
- Unit test path: `tests/domain/incidentFilterIntersection.test.ts`, `src/domain/event/incidentEngine.test.ts`
- Mutation target: `src/domain/event/incidentEngine.ts`, `src/server/engine/incidentTrigger.ts`
- Mutants to kill:
  - Bypassing the `allowRandomIncidents === false` guard must fail the empty-array assertion.
  - Using only the first element instead of full array intersection on `commissionTypes` must fail the `['gathering', 'subjugation']` assertion.
