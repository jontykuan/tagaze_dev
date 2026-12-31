# Ticket: wiring-03 — Talent System Wire-Up (Toggle, Synthesis, Fusion & Unlock Evaluator)

- **Priority**: P1
- **Blocked by**: none
- **Estimated size**: ~220 LOC
- **Target files**:
  - `src/domain/talent/talentToggleManager.ts`
  - `src/domain/talent/talentFusionLiberator.ts`
  - `src/domain/talent/talentFusionLiberator.test.ts`
  - `src/domain/talent/effectiveStats.ts`
  - `src/server/mcp/types.ts`
  - `src/server/mcp/executor.ts`
  - `src/server/mcp/executor.test.ts`

## Behavioral Goal
Reconcile talent domain stubs with `.mnb/STANDARDS.md` 4.4 (`maxTalentSlots`, `exclusiveGroup`, 4-tier fairy media `MT51001`–`MT54001`), persist `talentCounters` on `Character`, and wire `toggle_talent` + `synthesize_talent` into `game_act` and `game_look`.

## Contracts & Fixes
1. **`talentToggleManager.ts` (`STANDARDS.md` 4.4.2)**:
   - Delegate to `calculateTalentCapacity(baseVit, baseSpr)`, `canActivateTalent`, and `toggleTalentWithConstraints` (`src/domain/talent/talentCapacityEngine.ts`):
     - Zero-slot talents (`isPassivePass === true` on `MasterTalent` in `src/domain/talent/types.ts:124`) do not consume slots.
     - Mutual exclusion: enabling a talent in `exclusiveGroup` auto-deactivates any currently active talent sharing that `exclusiveGroup` (or returns `EXCLUSIVE_GROUP_CONFLICT` when `autoSwap !== true`).
     - Error codes: `TALENT_NOT_OWNED`, `TALENT_CAPACITY_FULL`.
2. **`talentFusionLiberator.ts` (`STANDARDS.md` 4.4.3)**:
   - Replace hardcoded catalyst `'MT52001'` with `'MT54001'` (仙子寶石, Tier 4 cross-talent fusion & spirit-beast evolution). Update `talentFusionLiberator.test.ts` accordingly.
3. **`talentCounters` storage (`talentUnlockEvaluator.ts`)**:
   - Store `talentCounters?: Record<string, number>` on `StoredCharacter` (serialized in `Character.extraJson`, defaulting to `{}`).
   - `game_act(action: 'unlock_talent', talentId)` validates via `isTalentUnlocked(talent, char.talentCounters ?? {})`, returning `TALENT_PREREQ_NOT_MET` on failure.
4. **MCP `game_act` Actions (`src/server/mcp/types.ts`, `executor.ts`)**:
   - `action: 'toggle_talent'`, args: `{ talentId: string, enabled?: boolean }` -> returns `{ activeTalentIds, maxTalentSlots, usedSlots }`.
   - `action: 'synthesize_talent'`, args: `{ targetTalentId: string }` -> invokes free functions `findAvailableSyntheses` / `executeSynthesis` (`src/domain/talent/talentSynthesisEngine.ts`) and `TalentFusionLiberator.fuse` consuming 1× `MT54001` and destroying raw ingredient talents; returns `INSUFFICIENT_CATALYST` (`MT54001`) or `MISSING_INGREDIENT_TALENTS` on failure.
5. **`game_look` & `effectiveStats.ts`**:
   - `calculateEffectiveCharacterStats` counts ONLY `activeTalentIds` plus owned zero-slot (`isPassivePass === true`) talents.
   - `game_look` includes `activeTalentIds`, `maxTalentSlots`, and `availableSyntheses` (via `findAvailableSyntheses`).

## Gherkin Acceptance Criteria
```gherkin
Feature: Talent toggle capacity, MT54001 fusion, and MCP wire-up

  Scenario: Enabling a talent beyond maxTalentSlots fails with TALENT_CAPACITY_FULL
    Given a character owns 3 slot-occupying talents and has maxTalentSlots = 2 with 2 active
    When Muse calls game_act with action "toggle_talent", talentId = thirdTalentId, enabled = true
    Then response isError is true with error "TALENT_CAPACITY_FULL"
    And activeTalentIds length remains 2

  Scenario: Synthesizing a fused talent consumes 1x MT54001 and removes raw ingredients
    Given a character owns raw talents ["TL_A", "TL_B"] and 1x "MT54001" in inventory
    When Muse calls game_act with action "synthesize_talent", targetTalentId = "TL_FUSED"
    Then response isError is false
    And character inventory count of "MT54001" decreases from 1 to 0
    And "TL_A" and "TL_B" are removed from owned talents while "TL_FUSED" is added

  Scenario: Synthesizing with only MT52001 (wrong tier) fails with INSUFFICIENT_CATALYST
    Given a character owns raw talents ["TL_A", "TL_B"] and 1x "MT52001" but 0x "MT54001"
    When Muse calls game_act with action "synthesize_talent", targetTalentId = "TL_FUSED"
    Then response isError is true with error "INSUFFICIENT_CATALYST"
```
