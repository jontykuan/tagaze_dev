# 04: Character Auto-Level Evaluator (PT-15)

**What to build:** Pure `applyExpAndAutoLevel(currentLevel: number, currentExp: number, gainedExp: number): { level: number; exp: number; levelsGained: number }` using deterministic per-level threshold `level * 200` EXP (consuming threshold EXP per level-up, looping for multi-level gains, preserving `upgradeAttribute` untouched).
**Blocked by:** None (frontier)
**Target files:** `src/domain/character/levelUp.ts`, `src/domain/character/levelUp.test.ts`
**Type / Schema boundary:** `(currentLevel: number, currentExp: number, gainedExp: number) => { level: number; exp: number; levelsGained: number }`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `level = 1, exp = 0, gainedExp = 200`, When `applyExpAndAutoLevel` runs, Then output `deep_equals { level: 2, exp: 0, levelsGained: 1 }`.
- [ ] Given `level = 1, exp = 0, gainedExp = 2580`, When `applyExpAndAutoLevel` runs, Then `level` is `5` (`200+400+600+800 = 2000` spent), `exp` is `580`, `levelsGained` is `4`.

## Deterministic Verification
- Unit test path: `src/domain/character/levelUp.test.ts`
- Mutation target: `src/domain/character/levelUp.ts`
- Mutants to kill:
  - Changing `while` to `if` (breaking multi-level gain) or flipping `>=` to `>` must turn tests red.
