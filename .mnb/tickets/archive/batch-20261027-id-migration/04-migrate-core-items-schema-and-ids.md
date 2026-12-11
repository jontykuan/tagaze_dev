# 04: Migrate Core Items Schema and IDs

**What to build:** Upgrade all 209 items in `src/data/items.ts` to canonical primary IDs matching `^(WP|AR|CS|MT)\d{5}$`. Remove the redundant `canonicalId` secondary field and eliminate legacy slug IDs.
**Blocked by:** 02
**Target files:**
- `src/data/items.ts`
- `src/data/items_alignment.test.ts`
- `src/data/master_item_schema.test.ts`
- `src/data/specialized_items.test.ts`
**Size budget:** Wide refactor (data migration + tests)

## Acceptance Criteria
- [ ] Given `SEEDED_ITEMS`, When audited, Then 100% of items have `id` matching `^(WP|AR|CS|MT)\d{5}$`.
- [ ] Given `MasterItem` interface, When inspected, Then `canonicalId` field is deleted because `id` is the canonical ID.
- [ ] Given item lookup by ID, When querying starter gear or shop catalogs, Then items are correctly retrieved by their 2-letter + 5-digit ID.

## Deterministic Verification
- Unit test path: `src/data/items_alignment.test.ts`, `src/data/master_item_schema.test.ts`
- Mutation target: `src/data/items.ts`
