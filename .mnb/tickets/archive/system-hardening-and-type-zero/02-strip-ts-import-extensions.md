# 02: Strip TS Import Extensions Across Codebase

**What to build:** Strip `.ts` extensions from all local relative import paths across `src/server/`, `src/domain/`, and `src/mobile/` to resolve all 132 `TS5097` errors without requiring `allowImportingTsExtensions`.
**Blocked by:** None (frontier)
**Target files:** Local imports across `src/server/`, `src/domain/`, `src/mobile/`
**Size budget:** Mechanical refactor (batch migration)

## Acceptance Criteria
- [ ] Given source files importing `.ts` files, When compiled with `tsc --noEmit`, Then zero `TS5097` errors are emitted.
- [ ] Given existing unit tests, When executing `npm test`, Then all test suites resolve modules cleanly and pass.

## Deterministic Verification
- Command: `npx tsc --noEmit` (filter for TS5097, count must be 0)
- Unit test path: `npm test`
