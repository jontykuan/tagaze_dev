# 04: Seed Permanent Passive Skills & Quest-Reward Composite Skills

**What to build:** Seed 5 permanent passive skills (`SK60001 [雙持心得]` .. `SK60005 [魔力節流]`) with `activation: 'passive'` and 6 quest-reward composite skills (`SK40206 [巧手拆解]`, `SK30206 [戰地整備]`, `SK50206 [加固掩體]`, `SK50207 [震地碎擊]`, `SK50208 [應急修補]`, `SK20208 [貼身護衛]`) in `src/data/skills.ts`.
**Blocked by:** 03
**Target files:** `src/data/skills.ts`, `src/domain/skill/passiveAndCompositeSkills.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `SEEDED_SKILLS`, When filtering by `activation === 'passive'`, Then `SK60001` (`dualWieldUnlock: true`), `SK60002` (`[草木辨識]`), `SK60003` (`encumbranceThresholdOffset: 15`), `SK60004` (`[危機直覺]`), and `SK60005` (`[魔力節流]`) are present.
- [ ] Given `SK20208 [貼身護衛]` and `SK50208 [應急修補]`, When inspected, Then `SK20208` applies `shield` (`all_allies`) + `intercept_guard`, and `SK50208` executes `dispose_token` on `['mechanism', 'environment']` + `execute_work_task` (`repair`) in `work` step.

## Deterministic Verification
- Unit test path: `src/domain/skill/passiveAndCompositeSkills.test.ts`
- Mutation target: `src/data/skills.ts`
