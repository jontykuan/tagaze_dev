# 31: GameRoom Settlement Fresh-Merge & In-Mission Gear Lock (PT-343)

**What to build:** Prevent equipped gear and concurrent town state from ever being wiped after commission settlement:
1. In `GameRoom.advanceOneTick`, unify BOTH `store.saveCharacter(ch)` sites (lines 421–461 settlement rewards AND lines 478–483 skill proficiency write-back) to re-fetch the latest character row via `D1Store.getCharacterById(ch.id)` immediately before persisting, merging ONLY the mission deltas (`silver`, `exp`, `reputation`, `completedMissionsCount`, `completedMissionIds`, loot drops into `inventory`, and changed `skills` proficiency) onto the fresh row so `equippedItems`, `pouchItems`, `flags`, and unrelated town mutations are preserved intact (and skill proficiency write-back never clobbers settlement rewards or fresh gear).
2. In `executor.ts`, reject `equip_gear` and `unequip_gear` with error code `CHARACTER_IN_MISSION` when the character is currently in an active `in_mission` party (matching the manual's locked-equipment guarantee).

**Blocked by:** None (frontier)
**Target files:**
- `src/server/do/gameRoom.ts`
- `src/server/mcp/executor.ts`
- `src/server/do/gameRoom.test.ts`

**Type / Schema boundary:**
- Error variant on `game_act` (`equip_gear` / `unequip_gear` while `in_mission`): `{ error: 'CHARACTER_IN_MISSION', message: string }`.
- No D1 schema change.

**Size budget:** Cohesive slice (<= 100 LOC across 2 source files + 1 test file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character with `equippedItems: ['WP01001', 'AR04001']` completes a commission via `GameRoom.advanceOneTick`, When settlement persists rewards, Then the saved character still has `equippedItems` deep-equal to `['WP01001', 'AR04001']` while also receiving the new `silver`, `exp`, and `loot`.
- [ ] Given a character's `flags` or `equippedItems` changed in D1 while a mission tick is settling (including when `skills` proficiency also changed on that tick), When `GameRoom.advanceOneTick` writes settlement and proficiency deltas, Then fresh D1 `equippedItems` AND settlement `silver`/`exp`/`loot` are all preserved (never overwritten by stale pre-tick `ch`).
- [ ] Given a character belongs to a party with `status === 'in_mission'`, When `game_act({ action: 'equip_gear', itemIds: ['WP01001'] })` or `unequip_gear` is called, Then it returns `isError: true` with `error === 'CHARACTER_IN_MISSION'` and leaves `equippedItems` unchanged.

## Deterministic Verification
- Unit test path: `src/server/do/gameRoom.test.ts`
- Mutation targets: `src/server/do/gameRoom.ts`, `src/server/mcp/executor.ts`
- Mutants to kill:
  - Saving the stale pre-tick `ch` object directly at either settlement or skill-proficiency write-back must fail the concurrent preservation test.
  - Allowing `equip_gear` while `party.status === 'in_mission'` must fail the lock test.
