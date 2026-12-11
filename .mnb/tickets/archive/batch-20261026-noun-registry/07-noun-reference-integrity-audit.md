# 07: Noun Reference Integrity Static Audit Test

**What to build:** Comprehensive static integrity test `src/domain/text/nounReferenceIntegrity.test.ts` scanning default noun registry against static datasets to assert zero unresolved tags.
**Blocked by:** 03-noun-tree-traversal, 04-noun-data-aggregator
**Target files:** `src/domain/text/nounReferenceIntegrity.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given default noun registry and core dataset strings, When scanning for noun tags, Then `unresolvableTags` is empty and test passes cleanly.

## Deterministic Verification
- Unit test path: `src/domain/text/nounReferenceIntegrity.test.ts`
- Mutation target: `src/domain/text/nounReferenceIntegrity.test.ts`
