# 08: MCP game_act Support for equip_gear and equip_skill (PT-14)

**What to build:** In `src/server/mcp/types.ts`, add optional `itemId`, `itemIds`, `skillId` to `game_act.inputSchema.properties` and document `equip_gear` / `equip_skill` in `description`. In `src/server/mcp/executor.ts` (`case 'game_act'`), **before** `checkActionAffordance` (which only accepts colon-namespaced actions), handle `action === 'equip_gear'` and `action === 'equip_skill'`: return `err('NO_CHARACTER', ...)` if `!target`; for `'equip_gear'`, normalize `ids = Array.isArray(a.itemIds) ? a.itemIds : (a.itemId ? [a.itemId] : [])` (require non-empty `INVALID_ARGS`), verify all IDs exist in `target.inventory` (`ITEM_NOT_OWNED`), add missing IDs to `target.equippedItems`, save character; for `'equip_skill'`, require `skillId` (`INVALID_ARGS`), append `{ slot: (target.equippedSkills?.length ?? 0) + 1, skillId }` if not already present, save character.
**Blocked by:** `07b-mcp-story-granted-items`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `game_act` args `{ characterId?: string, action: string, itemId?: string, itemIds?: string[], skillId?: string }`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given character holds `WP01001` and `AR04001` in `inventory`, When `game_act({ action: 'equip_gear', itemIds: ['WP01001', 'AR04001'] })` runs, Then `isError` is `false` and `act_10000_03` `EQUIP_GEAR` lock passes.
- [ ] Given character lacks `WP01001`, When `game_act({ action: 'equip_gear', itemId: 'WP01001' })` runs, Then `isError` is `true` with `error: 'ITEM_NOT_OWNED'`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Routing `equip_gear` through `checkActionAffordance` or skipping `inventory` ownership check must turn tests red.
