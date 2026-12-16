# 01: Narrative Template Resolver Helper (PT-14)

**What to build:** Export pure `resolveNarrativeText(text: string): string` in `src/data/` (avoiding `domain/text -> data` cycle) compiling `{{tab:...}}`, `{{subtab:...}}`, `{{item:...}}`, `{{skill:...}}`, `{{npc:...}}`, `{{commission:...}}` via `compileNounTemplate(text, defaultNounRegistry, 'zh-TW').text`.
**Blocked by:** None (frontier)
**Target files:** `src/data/resolveNarrativeText.ts`, `src/data/resolveNarrativeText.test.ts`
**Type / Schema boundary:** `(text: string) => string`
**Size budget:** <= 15 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `'請前往 [{{tab:menu}}] -> [{{subtab:equip}}] 穿戴 [{{item:WP01001}}] 與 [{{item:AR04001}}]。'`, When `resolveNarrativeText` runs, Then output contains no `'{{'` or `'}}'` and includes `'新兵短劍'` and `'漫遊者長衫'`.
- [ ] Given plain text `'前往酒館'`, When `resolveNarrativeText` runs, Then output equals `'前往酒館'`.

## Deterministic Verification
- Unit test path: `src/data/resolveNarrativeText.test.ts`
- Mutation target: `src/data/resolveNarrativeText.ts`
- Mutants to kill:
  - Returning raw `text` without calling `compileNounTemplate` must turn tests red.
