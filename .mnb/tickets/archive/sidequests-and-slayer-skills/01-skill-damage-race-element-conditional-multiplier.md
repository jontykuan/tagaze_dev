# 01: Skill Damage Race/Element Conditional Multiplier & Position Unbinding

**What to build:** Expand `SkillDamageEffect.conditionalMultiplier` to support monster race (`targetRaces`) and element (`targetElements`) bonus multipliers in `executeSkillDamage`, and remove `allowedPositions` filtering from `filterSkillsByMicroStepAndPosition` so skills bind strictly to action and weapon.
**Blocked by:** None (frontier)
**Target files:** `src/data/skills.ts`, `src/domain/mission/skillDamageExecutor.ts`, `src/domain/mission/microStepActionFilter.ts`, `src/domain/mission/skillDamageExecutor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a skill with `conditionalMultiplier` targeting `targetRaces: ['昆蟲', '無機物']` or `targetElements: ['dark']` with `factor: 1.5`, When `executeSkillDamage` is called against a matching target context, Then `totalDamage` is multiplied by `1.5`.
- [ ] Given a skill executed by a party member in any position (`vanguard`, `guerrilla`, `aider`, `rearguard`), When `filterSkillsByMicroStepAndPosition` evaluates the skill, Then only `allowedActions` is checked and position never blocks skill execution.

## Deterministic Verification
- Unit test path: `src/domain/mission/skillDamageExecutor.test.ts`
- Mutation target: `src/domain/mission/skillDamageExecutor.ts`, `src/domain/mission/microStepActionFilter.ts`
