# Ticket 10b: GameRoom Settlement Rewards & Party Reset (PT-05, PT-06)

- **Blocked by**: `08-gameroom-phase-injection-and-incident`, `10a-d1store-party-reset-and-report-loot`
- **Target files**: `src/server/do/gameRoom.ts`, `src/server/do/gameRoom.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
In `GameRoom.advanceOneTick` when `result.completed`: (1) if `session.status === 'completed'` and `commission` exists, for each non-NPC member (`!(ch as any).isNpc`), add `commission.rewardSilver ?? 0` to `ch.silver`, `commission.rewardExp ?? 0` to `ch.exp`, `commission.rewardReputation ?? 0` to `ch.reputation`, increment `completedMissionsCount`, materialize `commission.lootTable` (`minQty`), run `distributeCommissionLoot(party.rule?.lootContract ?? 'equal_split', ...)`, push `{ itemId, quantity }` to `ch.inventory`, call `await store.saveCharacter(ch)` for all rewarded members, and attach `report.pendingLeaderLoot` (if non-empty) before `saveCommissionReport`; (2) for both `completed` and `failed`, call `await store.resetPartyAfterMission(party.id)`.

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Completed CM40201 grants rewards to player characters and resets party
  Given a 2-player party finishing tick 4 of CM40201 with equal_split
  When advanceOneTick completes
  Then both members exp increase by 200, silver by 300, reputation by 1
  And store.getPartyById returns status "recruiting" and commissionId undefined
```
