# 04: Forum Auction Security and Anti-Dupe Protection

**What to build:** In `src/server/routes/forum.ts`, prevent item duplication and fake bidding exploits: verify seller owns item before creating auction, reject non-existent bidders in `/bid`, fix escrow refund to only return outbid amount rather than wiping out all escrow, and eliminate fallback to legacy `weapon_iron_sword`.
**Blocked by:** 01, 03
**Target files:** `src/server/routes/forum.ts`, `src/server/routes/forum_auction.test.ts`
**Size budget:** <= 20 LOC per handler

## Acceptance Criteria
- [ ] Given a seller posting an auction, When the seller does not possess the item or item is already locked, Then `POST /api/forum/posts` rejects the request with HTTP 400.
- [ ] Given a bid request with an invalid/non-existent `bidderId`, When `/bid` is called, Then the request is rejected with HTTP 404 instead of skipping payment and inflating highest bid.
- [ ] Given a bidder with multiple active auctions, When outbid on one auction, Then only the bid amount for that specific auction is refunded to the bidder's mailbox.

## Deterministic Verification
- Unit test path: `src/server/routes/forum_auction.test.ts`
- Mutation target: `src/server/routes/forum.ts`
