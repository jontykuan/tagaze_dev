# Ticket 07b: TickScheduler Work Action Dispatch & Score Return (PT-07, PT-09)

- **Blocked by**: `07a-engine-participant-attack-types`
- **Target files**: `src/server/engine/tickScheduler.ts`, `src/server/engine/tickScheduler.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
In `TickScheduler.advanceTickWithData`: resolve `commission` by `session.commissionId`; append `'work'` to `actions` when `commission?.types?.includes('gathering')` or `session.pool.getResources().length > 0` or any `enemy_defeated` exists; populate `attackStats` using `calculateDerivedStats(char)` midpoints `Math.floor(((min + max) / 2) * (1 + bonusPercent))`; and include `personalScores: pipelineResult.personalScores` in the returned object.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Gathering pool dispatches work and returns personalScores.hpLost
  Given a session with revealed_resource token and enemy with attackPower 15
  When TickScheduler.advanceTickWithData runs
  Then settlementTokens.diligence > 0
  And personalScores[vanguardId].hpLost is 15
```
