# Ticket 08: GameRoom Phase Injection & Incident Summary (PT-07, PT-08)

- **Blocked by**: `06a-spawn-matrix-pool-converter`, `06b-dispatch-threshold-phase-pool-and-log`, `07b-tick-work-action-and-score-return`
- **Target files**: `src/server/do/gameRoom.ts`, `src/server/engine/incidentTrigger.ts`, `src/server/do/gameRoom.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
In `GameRoom.advanceOneTick`, when `commission` exists and `isPhaseTransitionTick(commission, result.tick)` is true, locate the newly entered `MasterCommissionPhase` by matching cumulative `ticksCount` boundaries and add `spawnMatrixToPoolTokens(nextPhase.spawnMatrix, nextPhase.phaseIndex)` tokens to `session.pool`. In `incidentTrigger.ts`, ensure skipped returns still populate `candidates: 0`, `triggerRate: 0`, and `reason: skippedReason`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: CM40201 tick 1 injects phase 2 spawnMatrix and returns full incident summary
  Given CM40201 mission at tick 0
  When POST /api/missions/:id/tick runs tick 1
  Then response.result.incident has defined evaluated, candidates, triggerRate, and reason
  And saved poolTokensJson contains phase 2 tokens ("_p2_")
```
