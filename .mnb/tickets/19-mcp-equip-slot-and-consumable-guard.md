# 19: Equipment Body-Slot Exclusivity & Consumable Equip Guard (PT-196, PT-221)

**What to build:** Harden `game_act({ action: 'equip_gear' })` in `src/server/mcp/executor.ts`:
1. Reject non-equippable item types (`CONSUMABLE`, `MATERIAL`, `QUEST`) with `ITEM_NOT_EQUIPPABLE` (PT-196). Only `WEAPON`, `ARMOR`, `SHIELD`, `ACCESSORY` (or items with a defined equip slot) may be equipped.
2. Enforce body-slot exclusivity (PT-221): resolve each item's `equipSlot` / `slot` from `SEEDED_ITEMS`. If another item is already equipped in the same body slot, automatically replace the old item in that slot (or reject if duplicate slots are passed in the same `itemIds` batch with `DUPLICATE_EQUIP_SLOT`) and return `replacedItems` in the response.

**Blocked by:** None
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Error codes `ITEM_NOT_EQUIPPABLE`, `DUPLICATE_EQUIP_SLOT`; `equip_gear` response `replacedItems?`
**Size budget:** <= 25 LOC in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character owns consumable `CS11001`, When calling `game_act({ action: 'equip_gear', itemId: 'CS11001' })`, Then response returns `isError: true` with `error: 'ITEM_NOT_EQUIPPABLE'`.
- [ ] Given a character has `WP01001` equipped in `main_hand` and owns `WP01002` (also `main_hand`), When equipping `WP01002`, Then `equippedItems` contains `WP01002` and no longer contains `WP01001`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
