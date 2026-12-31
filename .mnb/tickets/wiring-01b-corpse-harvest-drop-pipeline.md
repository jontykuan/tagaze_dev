# Ticket: wiring-01b — Corpse Spawning, Harvest & Gathering Drop Pipeline

- **Priority**: P0
- **Blocked by**: `wiring-01a`
- **Estimated size**: ~220 LOC
- **Target files**:
  - `src/domain/pool/types.ts`
  - `src/server/engine/spawnMatrixPool.ts`
  - `src/domain/mission/missionDropResolver.ts` (new pure adapter)
  - `src/server/engine/tickScheduler.ts`
  - `src/server/do/gameRoom.ts`
  - `src/domain/mission/missionDropResolver.test.ts` (new)
  - `src/server/do/gameRoom.test.ts`

## Behavioral Goal
Propagate canonical monster/resource IDs into `PoolToken`, spawn corpse tokens upon monster defeat via `CorpseTokenSpawner`, evaluate corpse-harvest (`harvest_corpse`) and resource-gathering (`gather_resource`) drops from `SEEDED_MONSTER_DROPS` / `CorpseHarvestEntry` via `corpseHarvestConverter` and `carcassDropEvaluator`, and merge those drops into `GameRoom` settlement loot and `CommissionReport.rewardsSummary` (read by `spectatorFeed.ts` and `executor.ts` as `lastMissionReport`).

## Non-Goals
- Do NOT implement combat/buff/control skill effects in `TickPipeline` (handled by `wiring-01c`).
- Do NOT alter `SEEDED_COMMISSIONS.lootTable` base rewards; harvested/gathered drops are additive bonus drops.

## Seam & Adapter Contracts
1. **`EntityToken` metadata (`src/domain/pool/types.ts` & `src/server/engine/spawnMatrixPool.ts`)**:
   - Add optional fields `monsterCanonicalId?: string`, `speciesId?: string`, `resourceItemId?: string` to `EntityToken` (`src/domain/pool/types.ts:56`, member of `PoolToken` union).
   - `spawnMatrixToPoolTokens` populates `monsterCanonicalId` from `SEEDED_MONSTERS` canonical `id` (e.g. `MO11001`) and `resourceItemId` from resource key mapping (`res_stone` -> `MT11002`, `res_wood` -> `MT21001`, `res_dawnstar_tears` -> `MT21004`, `res_iron_ore` -> `MT11001`, etc.).
2. **Pure Adapter (`src/domain/mission/missionDropResolver.ts`)**:
   - `extractPartyHarvestSkills(skillIds: readonly string[], skillsDb: readonly MasterSkill[]): PartyHarvestSkill[]`: maps any `MasterSkill` whose `effects.some(e => e.type === 'harvest_corpse')` to `{ id, tags: ['corpse_harvest'] }` and `effects.some(e => e.type === 'gather_resource')` to `{ id, tags: ['gather_resource'] }`.
   - `convertMonsterDropsToEntries(drops: readonly CorpseHarvestEntry[]): DropItemEntry[]`: converts `weight` (1..100) deterministically to `baseDropRatePermille = Math.min(1000, Math.max(50, Math.round(entry.weight * 10)))`.
   - `resolveMissionHarvestDrops(args: { defeatedMonsterIds: string[]; gatheredResourceItemIds: string[]; partySkillIds: string[]; rolls: readonly number[] }): Array<{ itemId: string; quantity: number }>`:
     - Calls `CorpseTokenSpawner.spawnCorpse` for each defeated monster.
     - Calls `evaluateCorpseHarvest(extractPartyHarvestSkills(...))`. Only when `lootAllowed === true` does it call `evaluateCarcassDrops` using `SEEDED_MONSTER_DROPS` and `rolls` (defaulting to deterministic seeded PRNG when omitted).
     - For `gatheredResourceItemIds`, grants +1 bonus quantity per gathered resource when party has a `gather_resource` skill.
3. **`GameRoom` Settlement Persistence**:
   - Accumulate `harvestedDrops` across ticks (stored in `session.settlementMarkers` or `CommissionReport` loot merge) and merge into `lootItems` before `distributeCommissionLoot`, so both character `inventory` and `CommissionReport.rewardsSummary` (projected as `lastMissionReport` in `executor.ts` & `spectatorFeed.ts`) include harvested/gathered items.

## Gherkin Acceptance Criteria
```gherkin
Feature: Corpse harvest and resource gathering drops in server settlement

  Scenario: Party with SK50107 (harvest_corpse) receives monster drops on defeat
    Given a party snapshot includes skill "SK50107" (effects: harvest_corpse)
    And defeatedMonsterIds contains a monster present in SEEDED_MONSTER_DROPS
    When resolveMissionHarvestDrops runs with deterministic rolls [0, 0, 0]
    Then evaluateCorpseHarvest returns lootAllowed = true
    And returned drops contain at least 1 item from that monster's SEEDED_MONSTER_DROPS table

  Scenario: Party without harvest_corpse skill receives zero corpse drops
    Given a party snapshot has equippedSkills []
    And defeatedMonsterIds contains a monster present in SEEDED_MONSTER_DROPS
    When resolveMissionHarvestDrops runs with deterministic rolls [0, 0, 0]
    Then evaluateCorpseHarvest returns lootAllowed = false
    And returned corpse drops array is empty (length 0)

  Scenario: GameRoom settlement persists harvested drops into inventory and CommissionReport
    Given an in_progress CM40201 session with member snapshot equipping "SK50107" and "SK50102"
    When GameRoom completes the final tick
    Then CommissionReport.rewardsSummary[0].loot includes harvested/gathered item entries
    And Character.inventory quantities match base loot plus harvested/gathered loot
```
