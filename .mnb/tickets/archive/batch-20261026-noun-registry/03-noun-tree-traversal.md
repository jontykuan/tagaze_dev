# 03: Noun Tree Traversal for Nested Structures

**What to build:** Pure function `compileNounTree(data, registry, lang)` recursively compiling all string fields in arrays or nested objects while preserving object shapes.
**Blocked by:** 02-noun-compiler-pipeline
**Target files:** `src/domain/text/nounCompiler.ts`, `src/domain/text/nounCompiler.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a nested structure `{ title: '{{town:ankala_city}}', list: ['{{npc:hiruru}}'] }`, When compiling the tree, Then all inner string fields are compiled while numbers/booleans and array structures remain intact.
- [ ] Given a tree with unresolved tags, When compiling, Then it aggregates all unique `unresolvableTags` across the entire tree.

## Deterministic Verification
- Unit test path: `src/domain/text/nounCompiler.test.ts`
- Mutation target: `src/domain/text/nounCompiler.ts`
