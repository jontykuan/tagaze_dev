# 02: Noun Template Compiler Pipeline

**What to build:** Pure function `compileNounTemplate(text, registry, lang)` resolving `{{category:id}}` tags in strings, returning compiled text and list of unresolved tags without runtime exceptions.
**Blocked by:** 01-noun-registry-core
**Target files:** `src/domain/text/nounCompiler.ts`, `src/domain/text/nounCompiler.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a text containing `{{npc:hiruru}}` and registered name `'希魯魯'`, When compiling template, Then it replaces the tag with `'希魯魯'` and returns empty `unresolvableTags`.
- [ ] Given a text containing an unresolved tag `{{item:ghost_sword}}`, When compiling template, Then it preserves `{{item:ghost_sword}}` intact and includes it in `unresolvableTags`.

## Deterministic Verification
- Unit test path: `src/domain/text/nounCompiler.test.ts`
- Mutation target: `src/domain/text/nounCompiler.ts`
