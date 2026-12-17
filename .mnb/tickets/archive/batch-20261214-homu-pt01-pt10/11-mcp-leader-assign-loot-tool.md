# Ticket 11: MCP Leader Loot Assignment Tool (PT-05)

- **Blocked by**: `10a-d1store-party-reset-and-report-loot`, `10b-gameroom-settlement-rewards-and-reset`
- **Target files**: `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/types.test.ts`, `src/server/mcp/toolRegistry.test.ts`, `src/server/mcp/jsonRpc.test.ts`, `src/server/mcp/mcpRoute.test.ts`, `src/server/mcp/executor.test.ts`
- **LOC budget**: <= 20 LOC (handler + schema)

## Behavioral Goal
Register `game_distribute_loot` (`missionId`, `assignments: Array<{ characterId, itemId, quantity }>`) in `ALL_MCP_TOOL_SCHEMAS` and `OWNER_FORBIDDEN_WRITE_TOOLS` (tool count 19 -> 20; update assertions in those 4 test files; follow `types.test.ts` banned-phrase check). Handler verifies Muse role, loads `CommissionReport` (`report_${missionId}`), verifies `party.leaderId === caller.characterId`, validates assignments fit `report.pendingLeaderLoot` and belong to party members, appends `{ itemId, quantity }` to target members' inventories, saves characters, and clears `report.pendingLeaderLoot` via `store.updateCommissionReportData`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Leader assigns pendingLeaderLoot from CommissionReport to party member
  Given completed mission "m1" with pendingLeaderLoot [{ itemId: "MT21014", quantity: 2 }]
  When party leader calls game_distribute_loot with assignments [{ characterId: "c2", itemId: "MT21014", quantity: 2 }]
  Then c2.inventory includes { itemId: "MT21014", quantity: 2 }
  And report.pendingLeaderLoot is []
```
