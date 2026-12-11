# 06: Skill Token Consumption Validator

**What to build:** Implement validator checking if commission pool has sufficient contribution marks to satisfy skill `tokenCosts`, and computing bonus contribution output.
**Blocked by:** 02-commission-contribution-injector
**Target files:** `src/domain/mission/skillTokenInteractor.ts`, `src/domain/mission/skillTokenInteractor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a skill requiring token costs and a commission pool, When checked, Then returns whether costs can be satisfied and remaining pool marks.
- [ ] Given a skill declaring bonus contributions, When applied, Then outputs combined marks.

## Deterministic Verification
- Unit test path: `src/domain/mission/skillTokenInteractor.test.ts`
- Mutation target: `src/domain/mission/skillTokenInteractor.ts`
