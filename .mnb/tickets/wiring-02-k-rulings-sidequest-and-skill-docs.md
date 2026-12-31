# Ticket: wiring-02 — K Rulings 1 & 2, Sidequest Lock, Skill 3-Element Docs & Beta UX Fixes

- **Priority**: P0
- **Blocked by**: none
- **Estimated size**: ~200 LOC
- **Target files**:
  - `src/data/storyActs.ts`
  - `src/domain/event/storyPrerequisiteGuard.ts`
  - `src/data/skills.ts`
  - `src/data/mcpManual.ts`
  - `src/server/mcp/executor.ts`
  - `src/domain/event/storyPrerequisiteGuard.test.ts` (new or existing)
  - `src/server/mcp/executor.test.ts`

## Behavioral Goal
Enforce K 2026-12-31 Ruling 1 (choose-one skill sidequests strictly non-repeatable), K Ruling 2 (every skill exposes its 3 required elements: applicable positions, trigger actions, and effects), and resolve the 3 beta UX findings (`mcpManual` missing tools, item-deduction warning, and single-reward-track stance/reward split on `act_10116`–`10118`).

## Exact Enumerations (Zero Open-Ended Lists)
1. **Non-repeatable choose-one skill sidequest terminal acts (K Ruling 1)**:
   - Exact set: `['act_10108_03', 'act_10109_03', 'act_10110_03', 'act_10111_03', 'act_10112_04', 'act_10113_03', 'act_10114_03', 'act_10115_04', 'act_10116_04', 'act_10117_04', 'act_10118_04']` (and their parent act IDs when already in `completedActs`).
   - Calling `game_advance_story` on any act in this set when already present in `completedActs` MUST return error code `SIDEQUEST_ALREADY_COMPLETED` with zero skill/item/flag mutations.
2. **Skill 3-element format (K Ruling 2, compliant with `STANDARDS.md` 1.2 — structured fields, no unsolicited parenthetical UI clutter)**:
   - Add pure helper `formatSkillUsageSpec(skill: MasterSkill): { allowedPositions: string[]; allowedActions: string[]; effectSummary: string }` in `src/data/skills.ts`.
   - Attach `usageSpec` onto every skill-choice option returned by `game_advance_story` / `game_get_affordances` and document all skill categories' positions/actions/effects in `src/data/mcpManual.ts` (`skills` topic).
3. **Item-deduction preview (exact acts)**:
   - `act_10020_03` (`MT21006` 菌菇 ×30) and `act_10030_01` (`MT21004` 晨星淚 ×1): `storyPrerequisiteGuard.ts` adds optional `deductsItems?: Array<{ itemId: string; name: string; quantity: number }>` onto `StoryAdvanceValidation.blockedBy` and appends `（推進此章節將扣除 [品名] ×N）` to `blockedBy.reason` on `HAVE_ITEM_QTY` locks.
4. **Stance vs. Reward 2-step split (K 2026-12-31 Ruling 1A)**:
   - `act_10116_03`, `act_10117_03`, `act_10118_03` currently pack stance (node 1) + reward track (node 2) into one act with independent reward tracks (stance choice does NOT change available rewards).
   - Split each into `_03` (stance choice only) -> `_04` (reward track choice only, prerequisite `_03`). Branching quests where different branches grant different rewards (e.g. `act_10030_03a`/`03b`) remain untouched.
5. **Manual completeness (`src/data/mcpManual.ts`)**:
   - Document `game_auth` and `game_get_quest_summary` in `mcp_quickstart`.

## Gherkin Acceptance Criteria
```gherkin
Feature: K Rulings 1 & 2 and beta UX clarity

  Scenario: Choose-one skill sidequest cannot be replayed
    Given character "CH_1" already has "act_10108_03" in completedActs
    When Muse calls game_advance_story with actId "act_10108_03" and a different actionValue
    Then response isError is true with error "SIDEQUEST_ALREADY_COMPLETED"
    And character learnedSkills count does not increase

  Scenario: Every MasterSkill produces non-empty 3-element usageSpec
    Given all skills in SEEDED_SKILLS
    When formatSkillUsageSpec(skill) is called on each skill
    Then allowedPositions.length >= 1, allowedActions.length >= 1, and effectSummary.length > 0

  Scenario: act_10030_01 blockedBy previews MT21004 deduction
    Given character "CH_1" has 0 of "MT21004"
    When validateStoryAdvance checks "act_10030_01"
    Then blockedBy.reason includes "扣除" and "晨星淚" and blockedBy.deductsItems contains { itemId: "MT21004", quantity: 1 }

  Scenario: act_10116_03 records stance without forfeiting act_10116_04 reward
    Given character "CH_1" completes "act_10116_02"
    When Muse advances "act_10116_03" with stance "ql20116_stance_restoration"
    Then stance is recorded and "act_10116_04" becomes unlocked with all 3 reward track choices intact
```
