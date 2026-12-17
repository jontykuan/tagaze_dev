# 07b: MCP Story Granted Items Delivery via ID Lock (PT-14)

**What to build:** In `src/server/mcp/executor.ts`: (1) in `game_advance_story`, grant any `node.grantedItems` from `act.nodes` into `target.inventory` (`{ itemId, quantity: 1 }`) if missing and unconditionally `await store.saveCharacter(target)` when inventory changed; (2) in `game_interact_npc` (`dialogue`), if the latest completed act has an `eventLock` matching `npc.id` (`condition.npcId === npc.id || condition.numericNpcId === npc.numericId`) and the next act in `SEEDED_QUEST_ACTS` has `node.grantedItems` (e.g. `act_10000_02` -> `NP50050` -> `act_10000_03` `WP01001`, `AR04001`), grant those items if missing and save character (ID-based only, no Chinese name matching).
**Blocked by:** `07-mcp-story-template-and-granted-items`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `target.inventory` entries `{ itemId: string; quantity: number }`
**Size budget:** <= 18 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given character has completed `act_10000_00..02` and is at `FC00103`, When `game_interact_npc` is called for `NP50050`, Then `char.inventory` contains `WP01001` and `AR04001`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Skipping `store.saveCharacter(target)` after adding `grantedItems` must turn tests red.
