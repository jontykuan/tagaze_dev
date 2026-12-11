# 01: Standards and Validator Expansion (CHAR(7) Uniform ID)

**What to build:** Update system specification documents and prefix numeric ID validator to strictly enforce `[2 uppercase letters][5 digits]` (fixed length 7, `CHAR(7)`).
**Blocked by:** None (frontier)
**Target files:**
- `src/domain/types/prefixNumericIdValidator.ts`
- `src/domain/types/prefixNumericIdValidator.test.ts`
- `GLOSSARY.md`
- `.mnb/STANDARDS.md`
- `docs/context/06_numeric_id_registry.md`
**Size budget:** <= 20 LOC implementation change

## Acceptance Criteria
- [ ] Given any entity ID string, When validated by `isValidPrefixNumericId(id)`, Then it returns true if and only if matching `/^(TW|FC|NP|WP|AR|CS|MT|SK|TL|QL|QA|CM|ML|MO|AT|QT|CH|CR|IN|US)\d{5}$/`.
- [ ] Given an ID with 4 digits (e.g. `TW1001`, `NP5001`), When validated, Then it returns false.
- [ ] Given an ID with non-canonical prefix or random alphanumeric slug, When validated, Then it returns false.

## Deterministic Verification
- Unit test path: `src/domain/types/prefixNumericIdValidator.test.ts`
- Mutation target: `src/domain/types/prefixNumericIdValidator.ts`
