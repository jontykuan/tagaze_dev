# 04: Server Wipe Protection for Registered Testers

**What to build:** Preserve registered tester accounts and characters during server database reset or wipe operations.
**Blocked by:** None (frontier)
**Target files:** `src/server/db/wipeWhiteList.ts`, `src/server/db/fileDb.ts`, `src/server/db/wipeWhiteList.test.ts`
**Size budget:** <= 25 LOC

## Acceptance Criteria
- [ ] Given registered accounts with email domain `@tagaze.internal` or explicit whitelist entries in `wipeWhiteList.ts`, When `fileDb.resetPreservingWhitelist()` is called, Then whitelisted users and their linked characters are retained.
- [ ] Non-whitelisted temporary test data or unlinked records are pruned cleanly.
- [ ] `data/store.json` maintains valid JSON structure after reset.

## Deterministic Verification
- Unit test path: `src/server/db/wipeWhiteList.test.ts`
