# 06: Skill Effect Damage and SBPM Executor

**What to build:** Pure function calculating damage output from SkillDamageEffect using primary/secondary scaling attributes and SBPM spectrum.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/skillDamageExecutor.ts`, `src/domain/mission/skillDamageExecutor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a SkillDamageEffect and caster attributes
- [ ] When damage calculation executes
- [ ] Then final raw damage is scaled by multiplier and split across S/B/P/M spectrum according to sbpmMode.

## Deterministic Verification
- Unit test path: `src/domain/mission/skillDamageExecutor.test.ts`
- Mutation target: `src/domain/mission/skillDamageExecutor.ts`
