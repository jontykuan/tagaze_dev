# 04: Noun Data Aggregator & Seed Ingestion

**What to build:** Data aggregator function `createDefaultNounRegistry()` that populates a `NounRegistry` with static definitions from `facilitiesAndNpcs`, `regionsAndTowns`, `items`, `skills`, `creatures`, and `localization`.
**Blocked by:** 01-noun-registry-core
**Target files:** `src/data/nounDataAggregator.ts`, `src/data/nounDataAggregator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given static seeds loaded, When querying `resolveNoun('npc', 'hiruru')`, Then it returns `'希魯魯'`.
- [ ] Given static items loaded, When querying `resolveNoun('item', 'MT21004')`, Then it returns `'晨星淚'`.

## Deterministic Verification
- Unit test path: `src/data/nounDataAggregator.test.ts`
- Mutation target: `src/data/nounDataAggregator.ts`
