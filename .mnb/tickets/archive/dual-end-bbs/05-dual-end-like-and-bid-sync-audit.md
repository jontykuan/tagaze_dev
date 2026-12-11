# 05: Dual-End BBS Consistency & Escrow Verification

**What to build:** Comprehensive integration tests validating dual-end consistency (posts, likes, replies, auction escrow bids) across both standalone web API and game client endpoints.
**Blocked by:** 03, 04
**Target files:** `src/server/routes/dualEndForum.test.ts`
**Size budget:** <= 60 LOC test suite

## Acceptance Criteria
- [ ] Given a post created via web BBS session, When queried via game forum board API, Then the post appears with identical ID, author, and timestamp.
- [ ] Given a like dispatched from game forum, When fetched by web BBS, Then the push count increments deterministically.
- [ ] Given an auction bid submitted from web BBS with character silver escrow, When viewed from game forum, Then current highest bidder and amount match the deducted balance.

## Deterministic Verification
- Test run: `npx vitest run src/server/routes/dualEndForum.test.ts`
- Status check: 0 regressions across all 254 existing test suites.
