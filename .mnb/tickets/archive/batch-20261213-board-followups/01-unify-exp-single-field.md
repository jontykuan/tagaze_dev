# 01: Unify EXP Single Field (character.exp)

**What to build:** Route all commission settlement EXP rewards directly into `character.exp`, remove all writes to `character.unallocatedExp`, and update the settlement regression test so UI display (`StatusSubTab`) and attribute upgrades consume the same single field.
**Blocked by:** None (frontier)
**Target files:** `src/mobile/store/terminalStore.ts`, `src/mobile/components/terminal/party/CommissionSettlementBugfix.test.ts`
**Type / Schema boundary:** `Character.exp: number` (remove reliance on dynamic `unallocatedExp` index property).
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `terminalStore.character.exp` equals `100` and `terminalStore.character.unallocatedExp` is `undefined`, When `terminalStore.confirmCommissionSettlement()` settles a commission granting `250` EXP, Then `terminalStore.character.exp` equals `350` and `terminalStore.character.unallocatedExp` remains `undefined`.
- [ ] Given `terminalStore.character.exp` equals `50` and settlement grants `120` EXP, When `StatusSubTab` computes available EXP with `totalStagedCost` equal to `0`, Then displayed available EXP equals `170`.

## Deterministic Verification
- Unit test path: `src/mobile/components/terminal/party/CommissionSettlementBugfix.test.ts`
- Mutation target: `src/mobile/store/terminalStore.ts`
- Mutants to kill:
  - Writing EXP to `this.character.unallocatedExp` instead of `this.character.exp` must fail the `character.exp` equality assertion.
  - Overwriting `this.character.exp = exp` instead of accumulating `+= exp` must fail when initial `exp` is non-zero (`100` + `250` != `250`).
