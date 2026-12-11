# 06: Greedy Skill Pipeline and Idle Skip

**What to build:** Implement strict greedy evaluation pipeline (`skill requirement -> custom condition -> AG cost`) in `slotSequenceEvaluator.ts`. If no equipped skill meets conditions or has enough AG, return null (idle/skip).
**Blocked by:** 05
**Target files:** `src/domain/skill/slotSequenceEvaluator.ts`, `src/domain/skill/slotSequenceEvaluator.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given 3 equipped skills where Skill 1 fails condition, Skill 2 meets condition and AG cost <= remaining AG, When evaluating greedily, Then Skill 2 is selected.
- [ ] Given equipped skills where all fail custom conditions or exceed AG cost, When evaluating greedily, Then null is returned to skip the action tick.

## Deterministic Verification
- Unit test path: `src/domain/skill/slotSequenceEvaluator.test.ts`
- Mutation target: `src/domain/skill/slotSequenceEvaluator.ts`
