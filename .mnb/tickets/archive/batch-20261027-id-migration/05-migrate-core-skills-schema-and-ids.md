# 05: Migrate Core Skills Schema and IDs

**What to build:** Upgrade all 105 skills in `src/data/skills.ts` to canonical primary IDs matching `^SK\d{5}$`. Purge all 45 `legacyId` fields and eliminate obsolete actions `'combat'` and `'search'` from `allowedActions`.
**Blocked by:** 02
**Target files:**
- `src/data/skills.ts`
- `src/data/skills.test.ts`
**Size budget:** Wide refactor (data migration + tests)

## Acceptance Criteria
- [ ] Given `MASTER_SKILLS`, When audited, Then 100% of skills have `id` matching `^SK\d{5}$` (e.g. `SK10001` ~ `SK30010`).
- [ ] Given `MasterSkill` interface, When inspected, Then `legacyId` property is removed.
- [ ] Given `allowedActions` across all skills, When audited, Then only canonical 4-step micro-actions (`scout`, `support`, `counter`, `work`) are present; zero `'combat'` or `'search'` remain.

## Deterministic Verification
- Unit test path: `src/data/skills.test.ts`
- Mutation target: `src/data/skills.ts`
