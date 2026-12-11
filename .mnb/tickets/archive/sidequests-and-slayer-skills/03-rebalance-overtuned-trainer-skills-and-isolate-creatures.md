# 03: Rebalance Overtuned Trainer Skills & Isolate Creature Skills

**What to build:** Rebalance overtuned trainer skills (`SK40105 [拆解]`, `SK30103 [整理]`, `SK50108 [防禦工事]`, `SK10203 [壓制]`, `SK20102 [反擊]`) by trimming composite effects or adding shield/MP requirements, and isolate native creature skills (`SK80105`..`SK80109`, `SK80117`, `SK70102`, `SK70202`) to `trainerNpcId: 'creature_only'`.
**Blocked by:** 01
**Target files:** `src/data/skills.ts`, `src/domain/skill/skillRebalanceAudit.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `SK40105 [拆解]`, `SK30103 [整理]`, and `SK50108 [防禦工事]` in `SEEDED_SKILLS`, When inspected, Then `SK40105` no longer has `offset_interference`, `SK30103` no longer has `strip_preemptive`, and `SK50108` no longer grants a free `shield`.
- [ ] Given `SK20102 [反擊]` and `SK10203 [壓制]`, When inspected, Then `SK20102` requires a shield (`requireShield: true`) and `SK10203` costs `baseAgCost: 18, mpCost: 8`.
- [ ] Given native creature skills (`SK80105`, `SK80106`, `SK80108`, `SK80109`, `SK80117`, `SK70102`, `SK70202`), When inspected, Then `trainerNpcId` is `'creature_only'`.

## Deterministic Verification
- Unit test path: `src/domain/skill/skillRebalanceAudit.test.ts`
- Mutation target: `src/data/skills.ts`
