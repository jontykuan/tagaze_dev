# 11: GameRoom Settlement Auto-Level Wireup (PT-15)

**What to build:** In `src/server/do/gameRoom.ts` settlement (`result.completed`), run character reward & `applyExpAndAutoLevel(ch.level ?? 1, ch.exp ?? 0, commission.rewardExp ?? 0)` **before** `store.saveMissionSession(updatedRow)` and `buildCommissionReport(session, ...)` so `levelsGained > 0` level-up logs pushed to `session.logs` persist in both `MissionSession.logsJson` and `CommissionReport.reportJson`. Update `src/server/do/gameRoom.test.ts:163,167` (`CM40201` grants 200 EXP -> `level === 2`, `exp === 0`).
**Blocked by:** `04-character-auto-level-evaluator`
**Target files:** `src/server/do/gameRoom.ts`, `src/server/do/gameRoom.test.ts`
**Type / Schema boundary:** Existing `StoredCharacter.level` & `StoredCharacter.exp`
**Size budget:** <= 15 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a Lv1 character with `exp: 0` completes `CM40201` (`rewardExp: 200`), When `advanceOneTick` completes tick 4, Then saved character has `level === 2` and `exp === 0` and `CommissionReport` logs include level-up.

## Deterministic Verification
- Unit test path: `src/server/do/gameRoom.test.ts`
- Mutation target: `src/server/do/gameRoom.ts`
- Mutants to kill:
  - Omitting `ch.level = leveled.level` or saving `session.logs` before pushing level-up log must turn tests red.
