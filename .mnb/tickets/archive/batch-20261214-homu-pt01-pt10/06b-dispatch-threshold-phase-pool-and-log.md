# Ticket 06b: Dispatch Threshold, Phase Pool & Display Log (PT-03, PT-07, PT-10)

- **Blocked by**: `05-commission-threshold-guard`, `06a-spawn-matrix-pool-converter`
- **Target files**: `src/server/engine/missionDispatch.ts`, `src/server/do/gameRoom.ts`, `src/server/engine/missionDispatch.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
In `dispatchParty(store, party, missionId, commissionId, options?: { requireReady?: boolean })`: first check `party.status === 'recruiting'`, resolve `effectiveId = commissionId ?? party.commissionId`, look up `commission` in `SEEDED_COMMISSIONS`; when found, read `settings = await store.getPartySettings(party.id)` and enforce `validateCommissionDispatch(party, commission, { isReady: settings.isReady, requireReady: options?.requireReady ?? false })` **before** mutating `party.status = 'in_mission'` or calling `store.saveParty`. Set `maxTicks = commission.phases.reduce((s, p) => s + p.ticksCount, 0) || 8`, seed `PhaseTokenPool` via `spawnMatrixToPoolTokens(commission.phases[0].spawnMatrix, 1)`, and log `commission.title` instead of bare `commissionId`. In `GameRoom.handleDispatch`, pass `party.commissionId`, `{ requireReady: true }`, and wrap `dispatchParty` in `try/catch` returning HTTP 400 `{ error: e.message }` on error.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Validation failure leaves party status recruiting; valid CM40201 dispatch uses title and maxTicks=4
  Given a 1-member party for CM40201
  When dispatchParty runs
  Then it throws MIN_MEMBERS_NOT_MET and party remains "recruiting" in D1
  Given a 2-member [vanguard, scout] party for CM40201
  When dispatchParty runs
  Then session.maxTicks is 4 and session.logs[0] contains "平原初階甘草與碎石採集"
```
