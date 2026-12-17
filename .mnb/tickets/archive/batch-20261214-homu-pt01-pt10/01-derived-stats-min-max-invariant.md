# Ticket 01: Derived Stats Min/Max Invariant (PT-04)

- **Blocked by**: None
- **Target files**: `src/domain/character/character.ts`, `src/domain/character/character.test.ts`
- **LOC budget**: <= 20 LOC

## Behavioral Goal
Ensure `calculateDerivedStats` never produces `min > max` for `meleeAtk`, `rangedAtk`, or `magicAtk` for any of the 6 races (`human`, `highlander`, `half_elf`, `halfling`, `swamp_kin`, `beast_kin`).

## Acceptance Criteria (Gherkin)
```gherkin
Scenario: beast_kin and all 6 races have min <= max attack ranges
  When calculateDerivedStats is called for a Lv1 character of each of the 6 races
  Then meleeAtk.min <= meleeAtk.max
  And rangedAtk.min <= rangedAtk.max
  And magicAtk.min <= magicAtk.max
```
