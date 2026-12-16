# Ticket 06a: SpawnMatrix to PoolToken Converter (PT-07, PT-09)

- **Blocked by**: None
- **Target files**: `src/server/engine/spawnMatrixPool.ts`, `src/server/engine/spawnMatrixPool.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Export `spawnMatrixToPoolTokens(matrix: CommissionPhaseDef['spawnMatrix'], phaseIndex: number): PoolToken[]` (`CommissionPhaseDef` from `src/data/commissions.ts`). Convert `revealedMonsters` via `resolveMonsterToken` -> `EntityToken` (`subType: m.isPreemptive ? 'enemy_initiative' : 'enemy_normal'`, `hp: m.maxHp`, `maxHp: m.maxHp`, `attackPower: m.derivedStats?.meleeAtk?.max ?? 12`), `revealedResources` via `resolveResourceToken` -> `EntityToken` (`subType: 'revealed_resource'`), `environmentHazards` via `resolveEnvironmentToken` -> `EnvironmentToken` (`subType: 'env_negative'`), and `blankTokens` (`Array<{ revealedKind, count }>`) expanded by `count` into `EnvironmentToken` (`subType: 'whiteboard'`), all with unique IDs (`_p${phaseIndex}_${idx}`).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Convert CM40201 phase 2 spawnMatrix and blankTokens into PoolTokens
  When spawnMatrixToPoolTokens converts CM40201.phases[1].spawnMatrix with phaseIndex 2
  Then tokens include 1 enemy token with numeric attackPower > 0 and 2 revealed_resource tokens
  And all token IDs contain "_p2_" and are unique
```
