# 05: Full Persistence Integration Audit

**What to build:** End-to-end integration tests verifying complete tester account and character persistence from registration, custom naming, act progression, refresh rehydration, to wipe protection.
**Blocked by:** 01, 02, 03, 04
**Target files:** `src/mobile/store/full_persistence_audit.test.ts`
**Size budget:** <= 60 LOC test suite

## Acceptance Criteria
- [ ] Complete flow: Register account -> Create character -> Set custom name '夜刃' -> Advance to Act 04 -> Learn skill -> Rehydrate from new store session -> Verify character exists with name '夜刃', correct level, inventory, and learned skills.
- [ ] Server verification: Verify `fileDb.data.characters` contains the updated character with non-default name and linked `userId`.

## Deterministic Verification
- Test run: `npx vitest run src/mobile/store/full_persistence_audit.test.ts`
