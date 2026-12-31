# Ticket: wiring-01c — TickPipeline Skill Effects Integration

- **Priority**: P0
- **Blocked by**: `wiring-01a`
- **Estimated size**: ~240 LOC
- **Target files**:
  - `src/domain/engine/types.ts`
  - `src/domain/engine/pipeline.ts`
  - `src/domain/mission/skillEffectDispatcher.ts` (new pure dispatcher)
  - `src/server/engine/tickScheduler.ts`
  - `src/domain/mission/skillEffectDispatcher.test.ts` (new)
  - `src/server/engine/tickScheduler.test.ts`

## Behavioral Goal
Bridge canonical `PartyPosition` (`vanguard | guerrilla | aider | rearguard`) and `MasterSkill` (`equippedSkills` from departure snapshot) into `src/domain/engine/pipeline.ts` (`TickPipeline.executeTick`) so all skill effect types execute deterministically during server ticks and emit verifiable tick log lines.

## Non-Goals
- Do NOT replace damage/defense formulas with `combat/` spectrum math in this ticket (handled by `wiring-05`).
- Do NOT implement corpse/harvest item drops here (handled by `wiring-01b`).

## Seam & Mapping Contracts
1. **Canonical Role Mapping (`src/domain/engine/types.ts`)**:
   - Remove deprecated `'center'` from `JobRole` (`STANDARDS.md` 6.1.5); support `'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | 'support'` (mapping legacy `'support'` -> `'aider'`, `'scout'`/`'dps'` -> `'guerrilla'`).
   - Add `equippedSkillIds?: string[]` to `ParticipantPlan`.
2. **Pure Skill Effect Dispatcher (`src/domain/mission/skillEffectDispatcher.ts`)**:
   - `dispatchParticipantSkills(plan: ParticipantPlan, skillsDb: readonly MasterSkill[], state: TickSkillRuntimeState): TickSkillExecutionOutcome`
   - Action mapping (`ParticipantPlan.actions` `ActionType` <-> `MasterSkill.allowedActions` `TacticalAction`): `combat <-> counter`, `search <-> scout`, `support <-> support`, `work <-> work`.
   - Filters `plan.equippedSkillIds` by matching `allowedPositions` (canonical position) and mapped `allowedActions`.
   - Routes each `SkillEffect.type` deterministically using its exact union member type:
     - `damage` -> calls `executeSkillDamage` (`skillDamageExecutor.ts`)
     - `heal` -> calls `executeSkillHeal` (`skillSupportExecutor.ts`)
     - `shield` -> calls `executeSkillShield` (`skillSupportExecutor.ts`) -> writes `shieldPool[characterId]`
     - `cleanse_attachment` -> calls `executeSkillCleanse` (`skillSupportExecutor.ts`) -> removes negative attachments
     - `apply_attachment` -> calls `executeSkillApplyAttachment` (`skillAttachmentAndDisposalExecutor.ts`)
     - `dispose_token` -> calls `executeSkillDisposeToken` (`skillAttachmentAndDisposalExecutor.ts`)
     - `strip_preemptive` (`SkillStripPreemptiveEffect`: `targetScope`, `maxCount`) -> handled directly in `skillEffectDispatcher.ts`, downgrading up to `maxCount` `enemy_initiative` tokens to `enemy_normal`
     - `reveal_blank` (`SkillRevealBlankEffect`: `baseCount`, `scalingStat`) -> handled directly in `skillEffectDispatcher.ts`, revealing `baseCount` `whiteboard` tokens
     - `taunt` -> sets `tauntTargetId = plan.characterId` for enemy counterattack targeting
     - `intercept_guard` -> sets `guardInterceptorId = plan.characterId` (redirects 50% damage from lowest-HP ally)
     - `control_enemy` -> marks target enemy token `controlledThisTick = true` (skips enemy counterattack)
     - `modify_action_gauge` -> adjusts `effectiveDrawCapacity` (+1 when delta > 0)
     - `offset_interference` -> reduces environment interference penalty by effect value
     - `passive_modifier` -> applies flat/percent combat bonus to participant's tick roll
     - `execute_work_task` / `handle_environment` -> increments work/environment clearance progress by +1
     - `harvest_corpse` / `gather_resource` -> flags participant as active harvester/gatherer for `wiring-01b`
3. **`TickScheduler` & `TickPipeline`**:
   - `TickScheduler.advanceTickWithData` reads `equippedSkills` from `MemberDepartureSnapshot` (fallback: live `char.equippedSkills` / `char.learnedSkills`) and passes `equippedSkillIds` on `ParticipantPlan`.
   - `TickPipeline.executeTick` invokes `dispatchParticipantSkills` inside the tick step and appends formatted `[技能]` lines to `tickLogs`.

## Gherkin Acceptance Criteria
```gherkin
Feature: Equipped skills execute in TickPipeline according to position and action

  Scenario: Vanguard with taunt and shield absorbs enemy counterattack
    Given a vanguard participant equips a skill with effect "taunt" and a skill with effect "shield" (value 30)
    And an enemy token counterattacks for 25 damage during TickPipeline.executeTick
    Then tauntTargetId is set to the vanguard participant
    And shield absorbs 25 damage resulting in 0 HP loss to the vanguard
    And tickLogs contains "[技能]" entries for both skills

  Scenario: Skill restricted to rearguard does not trigger for vanguard
    Given a skill has allowedPositions ["rearguard"]
    And a vanguard participant has that skill equipped
    When dispatchParticipantSkills runs
    Then that skill is skipped (0 executions)
```
