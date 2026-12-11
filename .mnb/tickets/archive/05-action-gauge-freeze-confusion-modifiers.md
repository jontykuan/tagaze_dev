# 05: Action Gauge Freeze and Confusion Modifiers

**What to build:** Implement action gauge cost modifiers for `freeze` (+3% base compounding +3% per cast in tick) and `confusion` (±stacks * 5% fluctuation).
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/actionGaugeModifiers.ts`, `src/domain/mission/actionGaugeModifiers.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a skill cost and freeze active with cast count N, When modified, Then effective cost is adjusted by `+3% * (1 + N)`.
- [ ] Given a skill cost and confusion with S stacks, When modified with random roll, Then effective cost varies within `±(S * 5%)`.

## Deterministic Verification
- Unit test path: `src/domain/mission/actionGaugeModifiers.test.ts`
- Mutation target: `src/domain/mission/actionGaugeModifiers.ts`
