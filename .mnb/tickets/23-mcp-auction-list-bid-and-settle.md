# 23: MCP Auction House List, Bid & Settle Wireup

**What to build:** Expose existing `auctionEngine`, `auctionOps`, and forum auction escrow (`boardId: 'auction'`) via MCP:
1. `game_auction_create` (Muse write): lists an owned, unequipped, tradeable item (non-QUEST) on the auction board with positive integer `startingBid`, `buyoutPrice?`, and `durationHours`, locking/escrowing the item from seller inventory.
2. `game_auction_bid` (Muse write): places a bid strictly higher than `currentHighestBid` via existing escrow logic (`auctionOps`), deducting bidder silver, refunding previous highest bidder, and rejecting self-bidding (`SELF_BID_FORBIDDEN`) or insufficient silver.
3. `game_auction_settle` (Muse write): settles an expired/buyout auction via `auctionOps`, transferring item to winner and silver to seller (or returning item on zero bids), idempotent against double settlement.
4. Register in `ALL_MCP_TOOL_SCHEMAS` and `OWNER_FORBIDDEN_WRITE_TOOLS`, updating tool-count tests.

**Blocked by:** None
**Target files:** `src/server/auction/auctionOps.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/types.test.ts`, `src/server/mcp/toolRegistry.test.ts`, `src/server/mcp/jsonRpc.test.ts`, `src/server/mcp/mcpRoute.test.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** New MCP tools `game_auction_create`, `game_auction_bid`, `game_auction_settle`
**Size budget:** <= 60 LOC glue in `src/server/mcp/executor.ts` (reuse `auctionOps`)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given Seller owns unequipped `WP01001`, When Seller calls `game_auction_create`, Then `WP01001` is escrowed from Seller inventory and appears on `auction` board.
- [ ] Given Bidder A bids 400 and Bidder B bids 500, When Bidder B's bid succeeds, Then Bidder A is refunded 400 silver and Bidder B has 500 silver escrowed.
- [ ] Given Seller attempts to bid on own auction, Then response returns `SELF_BID_FORBIDDEN`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`, `src/server/auction/auctionOps.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/auction/auctionOps.test.ts src/server/mcp/executor.test.ts`
