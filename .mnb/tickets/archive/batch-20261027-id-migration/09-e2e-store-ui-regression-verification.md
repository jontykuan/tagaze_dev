# 09: E2E Store, UI & Full Regression Verification

**What to build:** Comprehensive regression gate. Verify that all store slices, UI presenter components, and test files interact cleanly with the uniform 2-letter + 5-digit database IDs. Zero legacy slugs remain in active data references.
**Blocked by:** 07, 08
**Target files:**
- `src/mobile/store/slices/*`
- `src/mobile/components/*`
- All test suites
**Size budget:** Full test suite verification & contract closure

## Acceptance Criteria
- [ ] Given `npm test`, When full test suite is executed, Then 100% of test files and test cases pass (235+ files, 0 failures).
- [ ] Given static code analysis of `src/data/`, When checking for legacy fields (`legacyId`, `canonicalId`), Then zero occurrences exist.
- [ ] Given runtime state persistence in store, When player equips items, learns skills, visits NPCs, or takes commissions, Then all IDs conform strictly to `^[A-Z]{2}\d{5}$`.

## Deterministic Verification
- Unit test path: `npm test` (full suite)
- Verification script: static AST check for legacy ID references
