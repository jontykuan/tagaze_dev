# 02: Talent Liberated Passive Slot Bonus

**What to build:** Allow liberated talents to grant permanent passive `extraSkillSlots` bonuses that take effect without being equipped in active talent capacity slots.
**Blocked by:** 01
**Target files:** `src/domain/talent/talentCapacityEngine.ts`, `src/domain/talent/talentCapacityEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a list of liberated talent IDs that include a talent granting `extraSkillSlots`, When calculating unlocked skill slots, Then the bonus is returned regardless of active talent capacity or equipped status.
- [ ] Given a character with zero liberated slot-expansion talents, Then the returned extra skill slots bonus is 0.

## Deterministic Verification
- Unit test path: `src/domain/talent/talentCapacityEngine.test.ts`
- Mutation target: `src/domain/talent/talentCapacityEngine.ts`
