# 04: Shop Purchase Pricing & Drawer Filtering

**What to build:** Fix `buyShopItem` in `terminalStore.ts` to charge `item.priceSilver` (falling back to `sellPrice * 2` or passed price) instead of `sellPrice || 450`, await purchase success in `NpcInteractionPanel.tsx` before showing feedback, and filter shop/skill drawers using canonical `itemType` (`'WEAPON' | 'ARMOR' | 'CONSUMABLE'`) and facility ID (`'FC00108'`).
**Blocked by:** 03-canonical-npc-facility-affordances
**Target files:** `src/mobile/store/terminalStore.ts`, `src/mobile/components/terminal/action/NpcInteractionPanel.tsx`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an item with `priceSilver: 50` and character `silver: 30`, When `buyItem(item.id, 1, 50)` is called, Then `buyShopItem` returns `false`, character silver remains `30`, and `NpcInteractionPanel` displays an insufficient silver message instead of purchase success.
- [ ] Given `selectedFacility.id` is `'FC00103'` (Forge), When `open_forge_shop` drawer renders, Then only items with `itemType === 'WEAPON' || itemType === 'ARMOR'` are listed.

## Deterministic Verification
- Unit test path: `tests/domain/shopPurchaseAndFilter.test.ts`
- Mutation target: `src/mobile/store/terminalStore.ts`
