# 06: Migrate Commissions and Incident Options

**What to build:** Upgrade all commissions in `src/data/commissions.ts` to `CM40001 ~ CM40409` as primary `id`. Remove redundant `numericId` and `comm_*` slugs. Update references to items, skills, and NPCs to canonical IDs.
**Blocked by:** 03, 04, 05
**Target files:**
- `src/data/commissions.ts`
- `src/data/incidents.ts`
- `src/domain/mission/` tests and engines
**Size budget:** Wide refactor (data migration + tests)

## Acceptance Criteria
- [ ] Given `SEEDED_COMMISSIONS`, When audited, Then 100% of commissions have `id` matching `^CM\d{5}$` (e.g. `CM40001 ~ CM40409`).
- [ ] Given commission rewards and requirements, When referencing items or skills, Then only canonical `WP/AR/CS/MT/SK` IDs are referenced.
- [ ] Given incident definitions in `src/data/incidents.ts`, When referencing items or conditions, Then only canonical IDs are referenced.

## Deterministic Verification
- Unit test path: `src/domain/mission/` test suite, `src/data/incidents.test.ts`
- Mutation target: `src/data/commissions.ts`, `src/data/incidents.ts`
