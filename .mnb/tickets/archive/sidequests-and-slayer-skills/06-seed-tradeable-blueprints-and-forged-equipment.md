# 06: Seed Tradeable Blueprints & Forged Equipment Recipes

**What to build:** Seed 12 tradeable blueprint items (`MT81002 [殞鐵超重錘圖紙]` .. `MT81013 [封魔灰燼法袍圖紙]`) and their 12 corresponding forged equipment items (`WP07301`, `WP01202`, `AR02201`, `AR13201`, `AR05202`, `WP13201`, `AR03202`, `AR12201`, `AR09203`, `AR03203`, `AR12202`, `AR04205`) in `src/data/items.ts` and register all recipes in `src/domain/economy/blueprintForgeEngine.ts`.
**Blocked by:** None (frontier)
**Target files:** `src/data/items.ts`, `src/domain/economy/blueprintForgeEngine.ts`, `src/domain/economy/blueprintForgeExpansion.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `MT81002` in `SEEDED_ITEMS`, When inspected, Then its name is `'殞鐵超重錘圖紙'` (not hundredfold) and its recipe in `BLUEPRINT_FORGE_RECIPES` outputs `'WP07301'`.
- [ ] Given all 12 new blueprints (`MT81002` .. `MT81013`), When `evaluateBlueprintForge` is called with sufficient materials, Then each returns `success: true` and a valid `outputItemId` present in `SEEDED_ITEMS`.

## Deterministic Verification
- Unit test path: `src/domain/economy/blueprintForgeExpansion.test.ts`
- Mutation target: `src/domain/economy/blueprintForgeEngine.ts`, `src/data/items.ts`
