# 02: Commission Contribution Injector

**What to build:** Implement deterministic engine contribution injector evaluating base marks: `might` (hostiles removed), `endur` (successful damage mitigation/block count), `mercy` (successful heal/cleanse count), `aware` (blank revealed, preemptive stripped, mechanism removed), `labor` (environment removed, carcass harvested), `foison` (natural resource harvested).
**Blocked by:** 01-token-pool-entities-and-expel-filter
**Target files:** `src/domain/mission/contributionInjector.ts`, `src/domain/mission/contributionInjector.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given battle/work events with token disposal and mitigation records, When injected, Then engine outputs exact CanonicalContributions matches: might, endur, mercy, aware, labor, foison.

## Deterministic Verification
- Unit test path: `src/domain/mission/contributionInjector.test.ts`
- Mutation target: `src/domain/mission/contributionInjector.ts`
