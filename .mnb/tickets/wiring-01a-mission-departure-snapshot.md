# Ticket: wiring-01a — Mission Departure Snapshot & Mid-Mission Gear Unlock (K Ruling 3)

- **Priority**: P0
- **Blocked by**: none
- **Estimated size**: ~180 LOC
- **Target files**:
  - `src/server/prisma/migrations/0010_mission_departure_snapshots.sql` (new)
  - `src/server/prisma/schema.prisma`
  - `src/server/db/d1Store.ts`
  - `src/server/db/inMemoryDb.ts`
  - `src/server/mcp/testUtils.ts`
  - `src/server/engine/missionDispatch.ts`
  - `src/server/do/gameRoom.ts`
  - `src/server/mcp/executor.ts`
  - `src/server/do/gameRoom.test.ts`

## Behavioral Goal
Freeze each party member's combat/skill/pouch snapshot at mission dispatch time in `MissionSession.memberSnapshotsJson`, read that frozen snapshot during ticks/settlement (falling back to live character rows for legacy `in_progress` rows where `memberSnapshotsJson` is `null`), and lift the `CHARACTER_IN_MISSION` block on `equip_gear`/`unequip_gear` (K 2026-12-31 Ruling 3).

## Non-Goals
- Do NOT implement skill execution or corpse drops in this ticket (handled by `wiring-01b` and `wiring-01c`).
- Do NOT modify existing `0001`–`0009` migrations.

## Data Contracts
- **D1 Migration (`0010_mission_departure_snapshots.sql`)**:
  ```sql
  ALTER TABLE "MissionSession" ADD COLUMN "memberSnapshotsJson" TEXT;
  ```
  (Strictly additive, `DEFAULT NULL`, safe for live `in_progress` rows.)
- **TypeScript Interface**:
  ```ts
  export interface MemberDepartureSnapshot {
    characterId: string;
    name: string;
    level: number;
    attributes: Attributes;
    equippedItems: string[];
    equippedSkills: string[]; // normalized skill IDs only
    pouchItems: Array<{ itemId: string; quantity: number }>;
    activeTalentIds: string[];
    isNpc?: boolean;
  }
  ```
  Stored on `MissionSessionRow.memberSnapshotsJson?: string` as `Record<string, MemberDepartureSnapshot>`.
- **Fallback Contract**: When `row.memberSnapshotsJson` is `null`/`undefined`, `GameRoom.advanceOneTick` falls back to loading live `Character` rows from `D1Store`.
- **Mid-Mission Gear/Skill Freedom**: Remove `CHARACTER_IN_MISSION` rejection in `src/server/mcp/executor.ts` (`equip_gear` around L2857 and `unequip_gear` around L2928). Active mission ticks continue using the frozen `MemberDepartureSnapshot`.

## Gherkin Acceptance Criteria
```gherkin
Feature: Immutable mission departure snapshot and mid-mission gear changes

  Scenario: Dispatch freezes member snapshot and mid-mission gear swap does not alter it
    Given character "CH_SNAP_1" has equippedItems ["WP01001"] and equippedSkills ["SK50107"]
    When party dispatches commission "CM40201" via dispatchParty
    Then MissionSession.memberSnapshotsJson contains "CH_SNAP_1" with equippedItems ["WP01001"] and equippedSkills ["SK50107"]
    When the Muse calls game_act with action "equip_gear" and itemIds ["AR04001"] while party status is "in_mission"
    Then the response succeeds (isError is false) and Character.equippedItems includes "AR04001"
    And MissionSession.memberSnapshotsJson for "CH_SNAP_1" still has equippedItems ["WP01001"]

  Scenario: Legacy in_progress MissionSession without memberSnapshotsJson falls back cleanly
    Given an in_progress MissionSession row with memberSnapshotsJson = null
    When GameRoom executes advanceOneTick
    Then tick advances from 0 to 1 without error using live Character rows
```
