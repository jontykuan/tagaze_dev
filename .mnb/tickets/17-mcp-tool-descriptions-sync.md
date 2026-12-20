# 17: Sync Stale MCP Tool Descriptions in types.ts

**What to build:** Update outdated tool `description` and `inputSchema` docs in `src/server/mcp/types.ts` so real MCP clients see accurate capabilities:
1. `game_act`: update `description` to list all live actions (`equip_gear`, `unequip_gear`, `equip_skill`, `buy_item`, `sell_item`, `upgrade_stat`) and their required parameters (`itemId`/`itemIds`, `skillId`, `quantity`, `stat`, `amount`).
2. `game_propose_division`: align role list in `description` to the 4 canonical roles (`vanguard`, `guerrilla`, `aider`, `rearguard`, plus aliases `scout`/`support`) and keep leader-only precondition accurate.
3. `game_form_party`: mention `lootContract` (`equal_split`/`leader_assign`/`sorted_contribution`) and `characterName` support in `description`.
4. Ensure all descriptions strictly avoid `/會得到|將獲得|必定掉落|保證成功/` (enforced by `types.test.ts`).

**Blocked by:** `16-manual-consistency-and-unimplemented-promises`
**Target files:** `src/server/mcp/types.ts`, `src/server/mcp/types.test.ts`
**Type / Schema boundary:** `ALL_MCP_TOOL_SCHEMAS` (tool count unchanged)
**Size budget:** <= 25 lines edited in `src/server/mcp/types.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `ALL_MCP_TOOL_SCHEMAS`, When inspecting `game_act.description`, Then it mentions `equip_gear`, `unequip_gear`, `equip_skill`, `buy_item`, `sell_item`, and `upgrade_stat`.
- [ ] Given `src/server/mcp/types.test.ts`, When executed, Then all 6 schema/consequence-rule tests pass.

## Deterministic Verification
- Unit test path: `src/server/mcp/types.test.ts`
- Verification command: `npx vitest run src/server/mcp/types.test.ts`
