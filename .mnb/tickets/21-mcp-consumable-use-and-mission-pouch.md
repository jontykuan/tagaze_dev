# 21: MCP Consumable Usage & Pre-Departure 2-Slot Mission Pouch

**What to build:** Expose the 29 seeded consumables and the 2-slot mission pouch promised in `mcpManual.ts` (`incident_rules`):
1. `game_act({ action: 'use_item', itemId, quantity? })`: validates `CONSUMABLE` item ownership and positive integer quantity, deducts from `inventory`, applies canonical consumable effect (HP/MP recovery or buff per `SEEDED_ITEMS`), persists to D1, and rejects use while `in_mission` if restricted.
2. `game_act({ action: 'set_pouch', itemIds })`: configures up to 2 consumable slots (`pouchItems`, max length 2) from character `inventory` while NOT `in_mission`; freezes `pouchItems` on `dispatchParty` (rejects changes with `PARTY_IN_MISSION` while dispatched).
3. Surface `pouchItems` in `game_look`.

**Blocked by:** `19-mcp-equip-slot-and-consumable-guard`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `game_act` actions `use_item` & `set_pouch`; error codes `POUCH_LIMIT_EXCEEDED`, `ITEM_NOT_CONSUMABLE`, `PARTY_IN_MISSION`
**Size budget:** <= 45 LOC in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character owns `CS11001` (x2), When calling `game_act({ action: 'use_item', itemId: 'CS11001', quantity: 1 })`, Then inventory count drops to 1 and HP/MP effect is returned.
- [ ] Given a character attempts `game_act({ action: 'set_pouch', itemIds: ['CS11001', 'CS11002', 'CS11003'] })`, Then response returns `isError: true` with `error: 'POUCH_LIMIT_EXCEEDED'`.
- [ ] Given a character is in an `in_mission` party, When calling `set_pouch`, Then response returns `isError: true` with `error: 'PARTY_IN_MISSION'`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
