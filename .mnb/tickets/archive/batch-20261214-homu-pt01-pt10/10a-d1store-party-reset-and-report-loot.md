# Ticket 10a: D1Store Party Reset & Report Pending Loot (PT-05, PT-06)

- **Blocked by**: `09-loot-contract-leader-assign-and-distributor`
- **Target files**: `src/domain/mission/types.ts`, `src/server/do/spectatorLog.ts`, `src/server/db/d1Store.ts`, `src/server/db/d1Store.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Add optional `lootContract?: LootContract` to `RecruitmentRule` (`src/domain/mission/types.ts`). Add `pendingLeaderLoot?: Array<{ itemId: string; quantity: number }>` to `CommissionReportData` (`spectatorLog.ts`). Add `D1Store.resetPartyAfterMission(partyId: string)` (updates `Party` row: `status='recruiting'`, `commissionId=NULL`, `isReady=0`, `lastMemberWaitStartedAt=NULL`, strips `ready`/`readyDivisionVersion` from `membersJson`) and `D1Store.updateCommissionReportData(missionSessionId: string, data: CommissionReportData)`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: resetPartyAfterMission clears in_mission, commissionId, and isReady
  Given a party in "in_mission" with commissionId "CM40201" and isReady=1
  When store.resetPartyAfterMission(party.id) runs
  Then getPartyById returns status "recruiting" and commissionId undefined
  And getPartySettings returns isReady false
```
