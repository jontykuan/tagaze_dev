# 11b: Wire Circulation Guard into Worker Auction Listing

**What to build:** Wire `assertItemCirculationAllowed(itemDef, 'auction')` into `POST /api/forum/posts` (`postType === 'auction'`) in `src/worker.ts:1875-1888` so non-auctionable items (such as `CS99001`「海寧根之淚」or `boundOnAcquire: true` items) are rejected with HTTP `403` (`ITEM_CIRCULATION_FORBIDDEN`) without mutating seller inventory (PR #2 Gap 5).
**Blocked by:** `11a-item-circulation-flags-and-guard`
**Target files:** `src/worker.ts`, `tests/server/auctionListingCirculation.test.ts`
**Type / Schema boundary:** On `postType === 'auction'` with `auctionItemId`, look up `findMasterItem(auctionItemId)` from `src/data/items.ts`; if `!assertItemCirculationAllowed(itemDef, 'auction').allowed`, return `403` JSON `{ error: 'ITEM_CIRCULATION_FORBIDDEN', message: '...' }` before `seller.inventory.splice`.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a seller holding `CS99001` calling `POST /api/forum/posts` with `postType: 'auction'` and `auctionItemId: 'CS99001'`, When handled by `src/worker.ts`, Then response status equals `403`, body contains `error: 'ITEM_CIRCULATION_FORBIDDEN'`, and `CS99001` remains in `seller.inventory`.
- [ ] Given a seller holding `WP01001` calling `POST /api/forum/posts` with `postType: 'auction'` and `auctionItemId: 'WP01001'`, When handled by `src/worker.ts`, Then listing succeeds and `WP01001` is deducted from `seller.inventory`.

## Deterministic Verification
- Unit test path: `tests/server/auctionListingCirculation.test.ts`
- Mutation target: `src/worker.ts`
- Mutants to kill:
  - Skipping the `assertItemCirculationAllowed` check before `seller.inventory.splice` must fail the `403` and inventory-unchanged assertions.
  - Rejecting `WP01001` when `auctionable` is `undefined` (default `true`) must fail the regular listing test.
