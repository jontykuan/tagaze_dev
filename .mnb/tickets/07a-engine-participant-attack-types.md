# Ticket 07a: Engine Participant AttackStats & Token AttackPower (PT-09)

- **Blocked by**: None
- **Target files**: `src/domain/engine/types.ts`, `src/domain/engine/pipeline.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Add optional `attackStats?: { melee: number; ranged: number; magic: number }` to `ParticipantPlan` (`src/domain/engine/types.ts`). In `TickPipeline.executeTick` (`src/domain/engine/pipeline.ts`), read enemy `enemy.attackPower ?? enemy.damage ?? 10`, and compute participant active combat damage via role lookup from `p.attackStats` (`vanguard`/`center` -> `melee`, `guerrilla` -> `ranged`, `rearguard`/`support` -> `magic`) falling back to `STR * 1.5` when `attackStats` is omitted.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Pipeline damage varies with participant attackStats and enemy attackPower
  Given vanguard with attackStats.melee 28 and initiative enemy with attackPower 15
  When TickPipeline.executeTick runs
  Then vanguard hpLost is 15 and player combat damage uses 28
```
