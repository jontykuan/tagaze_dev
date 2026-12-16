# Ticket 05: Commission Engine Dispatch Threshold Guard (PT-03)

- **Blocked by**: None
- **Target files**: `src/domain/mission/commissionThresholdGuard.ts`, `src/domain/mission/commissionThresholdGuard.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Create pure `validateCommissionDispatch(party: Party, commission: MasterCommission, options?: { isReady?: boolean; requireReady?: boolean }): { allowed: boolean; errorCode?: string; reason?: string }`. Checks: (1) `party.members.length >= (commission.minMembers ?? 1)` (`MIN_MEMBERS_NOT_MET`), (2) `party.members.length <= (party.rule?.maxMembers ?? 8)` (`MAX_MEMBERS_EXCEEDED`), (3) role coverage from `commission.requiredRoles ?? commission.storyInjection?.lockedPositionsQuota ?? party.rule?.requiredRoles` counting entries `> 0` with role aliases (`support`/`aider`, `scout`/`guerrilla`) (`REQUIRED_ROLE_MISSING`), (4) if `options?.requireReady` is true, require `options.isReady === true` (`PARTY_NOT_READY`).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: Reject 1-member party for CM40201 (minMembers 2)
  Given a 1-member party and CM40201
  When validateCommissionDispatch runs
  Then allowed is false and errorCode is "MIN_MEMBERS_NOT_MET"
Scenario: Allow CM40001 with [vanguard, support] matching lockedPositionsQuota { vanguard: 1, aider: 1 }
  Given a 2-member party [vanguard, support] and CM40001 with requireReady false
  When validateCommissionDispatch runs
  Then allowed is true
```
