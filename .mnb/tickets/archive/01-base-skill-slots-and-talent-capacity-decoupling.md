# 01: Base Skill Slots and Talent Capacity Decoupling

**What to build:** Decouple active skill slot count from character level. `getMaxSkillSlots` returns 4 base slots. Support adding `extraSkillSlots` without scaling by level.
**Blocked by:** None (frontier)
**Target files:** `src/domain/character/character.ts`, `src/domain/character/character.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a character of any level (e.g. Lv 1, Lv 10, Lv 50) without extra skill slot bonuses, When `getMaxSkillSlots(level)` is evaluated, Then it returns exactly 4.
- [ ] Given a character with `extraSkillSlots = 2` from liberated talents, When `getMaxSkillSlots(level, 2)` is evaluated, Then it returns 6.

## Deterministic Verification
- Unit test path: `src/domain/character/character.test.ts`
- Mutation target: `src/domain/character/character.ts`
