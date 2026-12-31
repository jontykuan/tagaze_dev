# Ticket: wiring-04 — Forge, Facility Service, Supply Box & Pouch Auto-Consume Wire-Up

- **Priority**: P1
- **Blocked by**: `wiring-01a`
- **Estimated size**: ~220 LOC
- **Target files**:
  - `src/domain/item/supplyBoxOpener.ts`
  - `src/domain/economy/facilityServiceEngine.ts`
  - `src/domain/economy/facilityServiceEngine.test.ts`
  - `src/domain/item/autoConsumableEngine.ts`
  - `src/domain/engine/pipeline.ts`
  - `src/server/mcp/types.ts`
  - `src/server/mcp/executor.ts`
  - `src/server/mcp/executor.test.ts`

## Behavioral Goal
Fix stub bugs in `supplyBoxOpener.ts` and `facilityServiceEngine.ts`, route `game_act(craft_item | open_supply_box)` and `game_interact_npc` facility services through the canonical domain engines (`blueprintForgeEngine`, `facilityServiceEngine`, `supplyBoxOpener`), and execute pouch auto-consumables inside `TickPipeline` using the departure snapshot pouch.

## Contracts & Fixes
1. **`supplyBoxOpener.ts`**:
   - Fix duplicate check on L19 (`boxItemId === 'CS90001' || boxItemId === 'CS90001'`) to accept both `'CS90001'` and `'CS91001'` (`[補給包]`, `STANDARDS.md` 5.1 & `src/data/items.ts:425`).
   - Wire `game_act(action: 'open_supply_box', itemId: 'CS90001' | 'CS91001')` in `executor.ts` (consumes 1 box, grants opened items, returns `ITEM_NOT_FOUND` if missing).
2. **`facilityServiceEngine.ts`**:
   - Align `npcCanonicalId` to `GLOSSARY.md` 1.1: `'NP05023'` -> `'NP50230'`, `'NP05022'` -> `'NP50220'`, `'NP05008'` -> `'NP50080'`.
   - Add Kaidra Tier 4 recipe: `kaidra_refine_fairy_gem` (`3x MT53001` -> `1x MT54001`, `NP50080`).
   - Wire `game_interact_npc({ npcId, actionType: 'facility_service', serviceId })` to call free function `executeFacilityService(serviceId, inventoryCounts)` (`src/domain/economy/facilityServiceEngine.ts:16`), persisting inventory delta and returning `SERVICE_NOT_FOUND` or `INSUFFICIENT_MATERIALS`.
3. **`blueprintForgeEngine.ts`**:
   - Route `game_act(action: 'craft_item', blueprintId)` in `executor.ts` through free function `evaluateBlueprintForge(blueprintId, inventoryCounts)` (`src/domain/economy/blueprintForgeEngine.ts:149`) so blueprint/material/silver consumption uses a single domain authority.
4. **`autoConsumableEngine.ts` + `TickPipeline`**:
   - Parse healing amount from `MasterItem.specialEffects` (`RESTORE_HP_<N>`, e.g. `CS11001` has `RESTORE_HP_50` -> `50` HP).
   - When a participant's HP drops to `<= 40%` of `maxHp` during a tick and `evaluateAutoConsumable` triggers on snapshot `pouchItems`, restore HP (`min(maxHp, hp + healAmount)`), decrement that pouch item's remaining snapshot quantity by 1 (persisting post-mission pouch consumption delta on settlement), and append a `[隨身欄]` tick log.

## Gherkin Acceptance Criteria
```gherkin
Feature: Supply box, facility service, forge, and pouch auto-consume wire-up

  Scenario: Opening CS91001 via game_act consumes the box and grants items
    Given character "CH_1" has 1x "CS91001" in inventory
    When Muse calls game_act with action "open_supply_box" and itemId "CS91001"
    Then response isError is false
    And inventory count of "CS91001" becomes 0
    And inventory receives the supply box reward items

  Scenario: Kaidra facility service refines 3x MT53001 into 1x MT54001
    Given character "CH_1" has 3x "MT53001" in inventory
    When Muse calls game_interact_npc with npcId "NP50080", actionType "facility_service", serviceId "kaidra_refine_fairy_gem"
    Then response isError is false
    And inventory has 0x "MT53001" and 1x "MT54001"

  Scenario: Auto-consumable triggers at <= 40% HP during tick and decrements pouch count
    Given participant HP is 35/100 and snapshot pouchItems has 1x "CS11001" (specialEffects: TRIGGER_HP_LTE_40, RESTORE_HP_50)
    When TickPipeline evaluates auto-consumable check
    Then HP increases by 50 (to 85) and remaining pouch count of "CS11001" becomes 0
    And tickLogs includes "[隨身欄]"
```
