# 01: Noun Registry Core Definition & Lookup

**What to build:** Pure domain `NounRegistry` factory for registering and resolving entity names across categories and languages (`zh-TW`, `en`).
**Blocked by:** None (frontier)
**Target files:** `src/domain/text/nounRegistry.ts`, `src/domain/text/nounRegistry.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a noun registered under `('npc', 'hiruru', { 'zh-TW': '希魯魯', 'en': 'Hiruru' })`, When querying `resolveNoun('npc', 'hiruru', 'zh-TW')`, Then it returns `'希魯魯'`.
- [ ] Given an unregistered category or ID, When querying `resolveNoun('item', 'unknown', 'zh-TW')`, Then it returns `undefined`.

## Deterministic Verification
- Unit test path: `src/domain/text/nounRegistry.test.ts`
- Mutation target: `src/domain/text/nounRegistry.ts`
