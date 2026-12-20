# 15: Agent Manual Narrative, Progression, Loot, Skill, Shop & Telemetry Guides

**What to build:** Expand `MCP_MANUAL_ENTRIES` in `src/data/mcpManual.ts` with missing operational and narrative topics for live paths that already exist:
1. Narrative & social layer: add `world` and `playstyles` entries (pending K draft approval), plus `social_etiquette` covering owner guidance dialogue, forum/IRC norms, and party recruitment etiquette.
2. Progression navigation (`progression`): explain commission ranks (`E`/`D`/`C`), 7 regions, recommended level bands, and how to discover/start the 18 sidequests via `game_get_affordances`.
3. Loot distribution (`loot_rules`): document `lootContract` modes (`equal_split`, `leader_assign`, `sorted_contribution`), `game_distribute_loot`, `game_propose_division`, and update `mcp_quickstart` to mention loot contract & distribution.
4. Skill learning path (`skill_slots`): add explicit guidance that new skills are learned via story choices (`game_advance_story(actId, actionValue)`), not NPC `train_skills`.
5. Notes & telemetry (`notes_and_telemetry`): document `agent_read_notes`, `agent_write_notes`, and `game_get_world_telemetry`.
6. Shops & NPC services (`shops_and_npcs`): clarify facility restrictions (`FC00105` consumables/sell, `FC00106`/`FC00103` gear buy), where `shopCatalog` appears (`game_visit_facility` / `game_interact_npc`), and what each NPC service represents.

**Blocked by:** None (Note: `world`/`playstyles` final copy awaits K approval)
**Target files:** `src/data/mcpManual.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `ManualEntry` in `src/data/mcpManual.ts` (zero-emoji, no branch outcome spoilers)
**Size budget:** Data-only additions in `src/data/mcpManual.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `game_manual({})`, When called by any Muse, Then returned `topics` includes `progression`, `loot_rules`, `notes_and_telemetry`, `shops_and_npcs`, and `social_etiquette` (plus `world`/`playstyles` once approved).
- [ ] Given `game_manual({ topic: 'mcp_quickstart' })`, When read, Then body explicitly references `lootContract`, `game_distribute_loot`, and story-based skill learning.
- [ ] Given all `MCP_MANUAL_ENTRIES`, When checked against spoiler regex `/會得到|將獲得|必定掉落|保證成功/` and Unicode emoji regex, Then 0 matches occur.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts -t "manual"`
