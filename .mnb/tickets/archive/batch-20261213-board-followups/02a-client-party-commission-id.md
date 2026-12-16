# 02a: Client Party Commission ID Persistence

**What to build:** Persist the selected `commissionId` in `PartySlice` (`currentCommissionId: string | null`) when `createParty` runs, and update `PartyView` (`partyState === 'lobby'`) and `terminalStore.startCommission` to consume `currentCommissionId` and reject missing IDs with `COMMISSION_NOT_SELECTED` instead of silently falling back to `availableCommissions[0]` or `'CM40001'`.
**Blocked by:** None (frontier)
**Target files:** `src/mobile/store/slices/partySlice.ts`, `src/mobile/components/terminal/PartyView.tsx`, `src/mobile/store/terminalStore.ts`, `tests/domain/partyCommissionBinding.test.ts`
**Type / Schema boundary:** `PartySlice.currentCommissionId: string | null`; `PartyView` distinguishes board preview (`partyState === 'none'`, showing `commissions`) from active lobby (`partyState === 'lobby'`, reading `currentCommissionId`); `startCommission(questId?: string)` rejects when both `questId` and `currentCommissionId` are absent/invalid (`COMMISSION_NOT_SELECTED`).
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `availableCommissions` contains `['CM40002', 'CM40003', 'CM40004', 'CM40006']`, When `createParty('CM40006')` is invoked, Then `currentCommissionId` equals `'CM40006'` and `startCommission()` uses `'CM40006'` rather than `'CM40002'` or `'CM40001'`.
- [ ] Given `currentCommissionId` equals `null`, When `startCommission()` is invoked without an explicit valid ID, Then commission execution does not start and an explicit `COMMISSION_NOT_SELECTED` error is logged/returned (no silent fallback).

## Deterministic Verification
- Unit test path: `tests/domain/partyCommissionBinding.test.ts`
- Mutation target: `src/mobile/store/slices/partySlice.ts`, `src/mobile/store/terminalStore.ts`
- Mutants to kill:
  - Restoring `|| this.availableCommissions[0]` or `'CM40001'` fallback in `partySlice.ts` / `terminalStore.ts` must fail the `'CM40006'` and `null`-rejection assertions.
  - Leaving `PartyView.tsx` lobby reading `commissions[0]` instead of `currentCommissionId` must fail lobby target assertions.
