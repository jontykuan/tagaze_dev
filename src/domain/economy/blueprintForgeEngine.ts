export interface ForgeRequirement {
  itemId: string;
  name: string;
  quantity: number;
}

export interface BlueprintForgeRecipe {
  blueprintId: string;
  canonicalBlueprintId: string;
  outputItemId: string;
  requirements: ForgeRequirement[];
}

export const BLUEPRINT_FORGE_RECIPES: BlueprintForgeRecipe[] = [
  {
    blueprintId: 'MT81001',
    canonicalBlueprintId: 'MT81001',
    outputItemId: 'AR03102',
    requirements: [
      { itemId: 'MT81001', name: '野戰肩帶設計圖紙', quantity: 1 },
      { itemId: 'MT31005', name: '硬皮', quantity: 10 },
      { itemId: 'MT11004', name: '金屬廢料', quantity: 10 },
      { itemId: 'MT41005', name: '蟻酸', quantity: 5 }
    ]
  },
  {
    blueprintId: 'MT81002',
    canonicalBlueprintId: 'MT81002',
    outputItemId: 'WP07302',
    requirements: [
      { itemId: 'MT81002', name: '殞鐵超重錘圖紙', quantity: 1 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 10 },
      { itemId: 'MT11004', name: '金屬廢料', quantity: 10 }
    ]
  },
  {
    blueprintId: 'MT81003',
    canonicalBlueprintId: 'MT81003',
    outputItemId: 'WP01202',
    requirements: [
      { itemId: 'MT81003', name: '雙子獵刃圖紙', quantity: 1 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 5 },
      { itemId: 'MT31005', name: '硬皮', quantity: 5 }
    ]
  },
  {
    blueprintId: 'MT81004',
    canonicalBlueprintId: 'MT81004',
    outputItemId: 'AR02202',
    requirements: [
      { itemId: 'MT81004', name: '荒原護目鏡圖紙', quantity: 1 },
      { itemId: 'MT31005', name: '硬皮', quantity: 5 },
      { itemId: 'MT31001', name: '生皮', quantity: 5 }
    ]
  },
  {
    blueprintId: 'MT81005',
    canonicalBlueprintId: 'MT81005',
    outputItemId: 'AR13202',
    requirements: [
      { itemId: 'MT81005', name: '急救腰包圖紙', quantity: 1 },
      { itemId: 'MT31005', name: '硬皮', quantity: 6 },
      { itemId: 'MT21004', name: '堅韌木料', quantity: 3 }
    ]
  },
  {
    blueprintId: 'MT81006',
    canonicalBlueprintId: 'MT81006',
    outputItemId: 'AR05202',
    requirements: [
      { itemId: 'MT81006', name: '鉚釘護腰圖紙', quantity: 1 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 8 },
      { itemId: 'MT11004', name: '金屬廢料', quantity: 8 }
    ]
  },
  {
    blueprintId: 'MT81007',
    canonicalBlueprintId: 'MT81007',
    outputItemId: 'WP13201',
    requirements: [
      { itemId: 'MT81007', name: '微光鈴鐺圖紙', quantity: 1 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 4 },
      { itemId: 'MT21004', name: '堅韌木料', quantity: 5 }
    ]
  },
  {
    blueprintId: 'MT81008',
    canonicalBlueprintId: 'MT81008',
    outputItemId: 'AR03204',
    requirements: [
      { itemId: 'MT81008', name: '綠洲防砂斗篷圖紙', quantity: 1 },
      { itemId: 'MT41001', name: '黏性蛛絲', quantity: 6 },
      { itemId: 'MT41002', name: '蛛顎', quantity: 4 }
    ]
  },
  {
    blueprintId: 'MT81009',
    canonicalBlueprintId: 'MT81009',
    outputItemId: 'AR12203',
    requirements: [
      { itemId: 'MT81009', name: '巡林護腕圖紙', quantity: 1 },
      { itemId: 'MT21002', name: '乾木枝', quantity: 6 },
      { itemId: 'MT31001', name: '生皮', quantity: 4 }
    ]
  },
  {
    blueprintId: 'MT81010',
    canonicalBlueprintId: 'MT81010',
    outputItemId: 'AR09201',
    requirements: [
      { itemId: 'MT81010', name: '騎士重盾圖紙', quantity: 1 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 10 },
      { itemId: 'MT11004', name: '金屬廢料', quantity: 6 }
    ]
  },
  {
    blueprintId: 'MT81011',
    canonicalBlueprintId: 'MT81011',
    outputItemId: 'AR02203',
    requirements: [
      { itemId: 'MT81011', name: '刺客眼罩圖紙', quantity: 1 },
      { itemId: 'MT31005', name: '硬皮', quantity: 6 },
      { itemId: 'MT41002', name: '蛛顎', quantity: 4 }
    ]
  },
  {
    blueprintId: 'MT81012',
    canonicalBlueprintId: 'MT81012',
    outputItemId: 'AR12202',
    requirements: [
      { itemId: 'MT81012', name: '斯提爾齒輪戒圖紙', quantity: 1 },
      { itemId: 'MT11004', name: '金屬廢料', quantity: 10 },
      { itemId: 'MT11001', name: '黑鐵礦石', quantity: 5 }
    ]
  },
  {
    blueprintId: 'MT81013',
    canonicalBlueprintId: 'MT81013',
    outputItemId: 'AR04205',
    requirements: [
      { itemId: 'MT81013', name: '怯魔法袍圖紙', quantity: 1 },
      { itemId: 'MT51001', name: '純淨水滴', quantity: 5 },
      { itemId: 'MT31005', name: '硬皮', quantity: 5 }
    ]
  }
];

export function evaluateBlueprintForge(blueprintId: string, inventoryCounts: Record<string, number>) {
  const recipe = BLUEPRINT_FORGE_RECIPES.find(r => r.blueprintId === blueprintId || r.canonicalBlueprintId === blueprintId);
  if (!recipe) return { success: false, outputItemId: '', consumedItems: [], missingItems: [] };
  const missing = recipe.requirements.filter(req => (inventoryCounts[req.itemId] || 0) < req.quantity);
  if (missing.length > 0) return { success: false, outputItemId: recipe.outputItemId, consumedItems: [], missingItems: missing };
  const consumed = recipe.requirements.map(r => ({ itemId: r.itemId, quantity: r.quantity }));
  return { success: true, outputItemId: recipe.outputItemId, consumedItems: consumed, missingItems: [] };
}
