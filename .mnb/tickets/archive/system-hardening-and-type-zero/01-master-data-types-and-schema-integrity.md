# 01: Master Data Types and Schema Integrity

**What to build:** Synchronize master data TypeScript interfaces with actual definitions: update `CanonicalAttachmentId` in `src/data/attachments.ts` to `AT10001~AT30005` without obsolete `.slug`/`.canonicalId` properties; expand `CommissionPhaseDef.phaseIndex` to include higher multi-phase indices; add `tokenId?: string` to `MasterCreature`; add `agi: number` to `MasterFriend.stats`.
**Blocked by:** None (frontier)
**Target files:** `src/data/attachments.ts`, `src/data/commissions.ts`, `src/data/creatures.ts`, `src/data/friends.ts`
**Size budget:** <= 20 LOC per edit

## Acceptance Criteria
- [ ] Given `attachments.ts`, When compiled with `tsc`, Then all `CanonicalAttachmentId` references match `AT10001~AT30005` with zero property mismatch errors.
- [ ] Given multi-phase commissions (e.g. phases 4, 5, 6), When typechecked, Then `phaseIndex` is valid and does not cause TS2322.
- [ ] Given `MasterCreature` definitions with `tokenId`, When typechecked, Then `tokenId` is recognized as an optional string.
- [ ] Given `MasterFriend` stats, When defining veteran companions, Then `agi` is present in the `stats` record.

## Deterministic Verification
- Unit test path: `src/data/friends_companion.test.ts`, `src/data/creatures.test.ts`
- Verification command: `npx tsc --noEmit src/data/attachments.ts src/data/commissions.ts src/data/creatures.ts src/data/friends.ts`
