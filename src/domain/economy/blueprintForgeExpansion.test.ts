import { describe, it, expect } from 'vitest';
import { BLUEPRINT_FORGE_RECIPES, evaluateBlueprintForge } from './blueprintForgeEngine';
import { SEEDED_ITEMS, findMasterItem } from '../../data/items';

describe('Tradeable Blueprints & Forged Equipment Expansion (Ticket 06)', () => {
  const newBlueprintIds = [
    'MT81002', 'MT81003', 'MT81004', 'MT81005', 'MT81006', 'MT81007',
    'MT81008', 'MT81009', 'MT81010', 'MT81011', 'MT81012', 'MT81013'
  ];

  it('seeds 12 tradeable blueprint items in SEEDED_ITEMS', () => {
    for (const id of newBlueprintIds) {
      const item = findMasterItem(id);
      expect(item, `Blueprint ${id} should exist`).toBeDefined();
      expect(item?.itemType).toBe('MATERIAL');
      expect(item?.tier).toBeGreaterThanOrEqual(2);
      expect(item?.priceSilver).toBeGreaterThan(0);
    }

    const hammerBlueprint = findMasterItem('MT81002');
    expect(hammerBlueprint?.name).toBe('殞鐵超重錘圖紙');

    const shieldBlueprint = findMasterItem('MT81010');
    expect(shieldBlueprint?.name).toBe('騎士重盾圖紙');

    const eyepatchBlueprint = findMasterItem('MT81011');
    expect(eyepatchBlueprint?.name).toBe('刺客眼罩圖紙');
  });

  it('registers all 12 blueprint recipes in BLUEPRINT_FORGE_RECIPES and matches output items', () => {
    expect(BLUEPRINT_FORGE_RECIPES.length).toBeGreaterThanOrEqual(13); // 1 legacy + 12 new

    for (const id of newBlueprintIds) {
      const recipe = BLUEPRINT_FORGE_RECIPES.find(r => r.blueprintId === id || r.canonicalBlueprintId === id);
      expect(recipe, `Recipe for ${id} should exist`).toBeDefined();
      expect(recipe?.requirements.length).toBeGreaterThanOrEqual(2);

      const outputItem = findMasterItem(recipe!.outputItemId);
      expect(outputItem, `Output item ${recipe!.outputItemId} should exist in SEEDED_ITEMS`).toBeDefined();
    }

    const shieldRecipe = BLUEPRINT_FORGE_RECIPES.find(r => r.blueprintId === 'MT81010');
    expect(shieldRecipe?.outputItemId).toBe('AR09201');

    const eyepatchRecipe = BLUEPRINT_FORGE_RECIPES.find(r => r.blueprintId === 'MT81011');
    expect(eyepatchRecipe?.outputItemId).toBe('AR02203');
    const eyepatch = findMasterItem('AR02203');
    expect(eyepatch?.defaultSlot).toBe('頭中');
    expect(eyepatch?.advancedModifiers?.critDamageBonus).toBe(25);
  });

  it('evaluates successful forging when all required materials are provided', () => {
    const inventory = {
      MT81002: 1,
      MT11001: 20,
      MT11004: 20
    };
    const result = evaluateBlueprintForge('MT81002', inventory);
    expect(result.success).toBe(true);
    expect(result.outputItemId).toBe('WP07302');
    expect(result.consumedItems.length).toBeGreaterThan(0);
    expect(result.missingItems.length).toBe(0);
  });
});
