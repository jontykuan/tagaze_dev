# 26: MCP Blacksmith Forge & Attachments Wireup

**What to build:** Expose blacksmith (`FC00103`) forging/enhancement and the 33 seeded attachments/blueprints via MCP:
1. `game_act({ action: 'craft_item', blueprintId })` (or dedicated `game_forge` tool): requires character at `FC00103` (`FACILITY_MISMATCH` otherwise), validates blueprint/material ownership and silver cost from canonical master data (`SEEDED_ITEMS` / `SEEDED_RECIPES`), deducts materials & silver, and grants the crafted gear.
2. `game_act({ action: 'attach_gear', itemId, attachmentId })`: attaches a valid attachment to owned gear at `FC00103`, persisting attachment state and reflecting it in `game_look`.
3. Update `NP50050` (Foca) `services` in `game_interact_npc` to mark `craft` as `callable: true` with `howToUse`.

**Blocked by:** `19-mcp-equip-slot-and-consumable-guard`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `craft_item` / `attach_gear` actions; error codes `FACILITY_MISMATCH`, `INSUFFICIENT_MATERIALS`, `INVALID_BLUEPRINT`
**Size budget:** <= 55 LOC in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character is NOT at `FC00103`, When calling `craft_item`, Then response returns `FACILITY_MISMATCH`.
- [ ] Given a character at `FC00103` holds required materials & silver, When calling `craft_item`, Then materials & silver are deducted and crafted gear is added to `inventory`.
- [ ] Given insufficient materials, When calling `craft_item`, Then `INSUFFICIENT_MATERIALS` is returned with zero state mutation.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
