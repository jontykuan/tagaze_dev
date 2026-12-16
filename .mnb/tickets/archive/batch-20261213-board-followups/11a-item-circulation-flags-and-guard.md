# 11a: Item Circulation Flags, Paid Item Seed & Pure Guard

**What to build:** Add the 7 circulation flags (`auctionable`, `mailable`, `sellableToShop`, `droppable`, `storable`, `boundOnAcquire`, `acquisition`) as optional fields on `MasterItem` in `src/data/items.ts`, seed paid item `CS99001`「海寧根之淚」, and create pure domain guard `src/domain/item/circulationGuard.ts` exporting `assertItemCirculationAllowed(item, action)`.
**Blocked by:** None (frontier)
**Target files:** `src/data/items.ts`, `src/domain/item/circulationGuard.ts`, `tests/domain/itemCirculationGuard.test.ts`
**Type / Schema boundary:** `MasterItem` optional flags default to `{ auctionable: true, mailable: true, sellableToShop: true, droppable: true, storable: true, boundOnAcquire: false, acquisition: 'any' }`; `CS99001`「海寧根之淚」uses `itemType: 'CONSUMABLE'`, `tier: 9`, `priceSilver: 0`, `sellPrice: 0`, `weight: 0`, `description: '用於轉生儀式的珍貴課金結晶。'`, `auctionable: false`, `mailable: false`, `sellableToShop: false`, `droppable: false`, `storable: true`, `boundOnAcquire: true`, `acquisition: 'official_store_only'`. `assertItemCirculationAllowed(item: MasterItem, action: 'auction' | 'mail' | 'shop_sell' | 'storage'): { allowed: boolean; reason?: string }`.
**Size budget:** <= 20 LOC (per file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_ITEMS` entry `id: 'CS99001'` (`name: '海寧根之淚'`), When inspected, Then `auctionable === false`, `mailable === false`, `sellableToShop === false`, `droppable === false`, `storable === true`, `boundOnAcquire === true`, and `acquisition === 'official_store_only'`.
- [ ] Given `CS99001` passed to `assertItemCirculationAllowed`, When `action` is `'auction'`, `'mail'`, or `'shop_sell'`, Then `allowed` equals `false`; When `action` is `'storage'`, Then `allowed` equals `true`.
- [ ] Given a regular item with undefined flags passed to `assertItemCirculationAllowed`, When `action` is `'auction'`, Then `allowed` equals `true`.

## Deterministic Verification
- Unit test path: `tests/domain/itemCirculationGuard.test.ts`
- Mutation target: `src/domain/item/circulationGuard.ts`, `src/data/items.ts`
- Mutants to kill:
  - Returning `allowed: true` when `item.auctionable === false` must fail the `CS99001` auction assertion.
  - Treating `undefined` `auctionable` as `false` must fail the regular-item assertion.
