# 05: Seed Race/Element Slayer & Weapon Archetype Skills

**What to build:** Seed 11 race/element bonus-damage and weapon-archetype skills (`SK70208 [鎮魂曲]`, `SK50209 [破殼重擊]`, `SK10210 [刈草斬]`, `SK10209 [穿鱗刺]`, `SK10208 [伏獸勁]`, `SK10213 [除穢炎擊]`, `SK10211 [貫陣突擊]`, `SK10212 [遊身掌]`, `SK10214 [斷影擊]`, `SK50210 [碎機擊]`, `SK70209 [逆流震爆]`) in `src/data/skills.ts` with zero `allowedPositions` bindings.
**Blocked by:** 01, 04
**Target files:** `src/data/skills.ts`, `src/domain/skill/slayerAndArchetypeSkills.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `SK10211 [貫陣突擊]` and `SK10212 [遊身掌]`, When inspected in `SEEDED_SKILLS`, Then `SK10211` binds to `['counter']` and `['lance', 'spear']` with `allowedPositions` undefined, and `SK10212` binds to `['counter']` and `['knuckle']`.
- [ ] Given `SK70208 [鎮魂曲]`, `SK50209 [破殼重擊]`, `SK10210 [刈草斬]`, `SK10209 [穿鱗刺]`, `SK10208 [伏獸勁]`, `SK10213 [除穢炎擊]`, `SK10214 [斷影擊]`, `SK50210 [碎機擊]`, and `SK70209 [逆流震爆]`, When inspected, Then each defines `conditionalMultiplier` with `targetRaces` or `targetElements` and factor `>= 1.45`.

## Deterministic Verification
- Unit test path: `src/domain/skill/slayerAndArchetypeSkills.test.ts`
- Mutation target: `src/data/skills.ts`
