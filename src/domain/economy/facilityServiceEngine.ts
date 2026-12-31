export interface FacilityServiceRecipe {
  serviceId: string;
  npcCanonicalId: string;
  outputItemId: string;
  restReductionMs?: number;
  costs: { itemId: string; quantity: number }[];
}

export const FACILITY_SERVICE_RECIPES: FacilityServiceRecipe[] = [
  { serviceId: 'caregiver_brew_stamina', npcCanonicalId: 'NP50230', outputItemId: 'CS11002', restReductionMs: 600000, costs: [{ itemId: 'MT21003', quantity: 3 }] },
  { serviceId: 'foreman_exchange_blueprint', npcCanonicalId: 'NP50220', outputItemId: 'MT81001', costs: [{ itemId: 'MT11001', quantity: 5 }, { itemId: 'MT11002', quantity: 5 }] },
  { serviceId: 'kaidra_refine_fairy_crystal', npcCanonicalId: 'NP50080', outputItemId: 'MT52001', costs: [{ itemId: 'MT51001', quantity: 3 }] },
  { serviceId: 'kaidra_refine_high_fairy_crystal', npcCanonicalId: 'NP50080', outputItemId: 'MT53001', costs: [{ itemId: 'MT52001', quantity: 3 }] },
  { serviceId: 'kaidra_refine_fairy_gem', npcCanonicalId: 'NP50080', outputItemId: 'MT54001', costs: [{ itemId: 'MT53001', quantity: 3 }] }
];

export function executeFacilityService(serviceId: string, inventoryCounts: Record<string, number>) {
  const recipe = FACILITY_SERVICE_RECIPES.find(r => r.serviceId === serviceId);
  if (!recipe) return { success: false, outputItemId: '', consumedItems: [], rewardExp: 0, restReductionMs: 0 };
  const canAfford = recipe.costs.every(c => (inventoryCounts[c.itemId] || 0) >= c.quantity);
  if (!canAfford) return { success: false, outputItemId: recipe.outputItemId, consumedItems: [], rewardExp: 0, restReductionMs: 0 };
  return { success: true, outputItemId: recipe.outputItemId, consumedItems: recipe.costs, rewardExp: 0, restReductionMs: recipe.restReductionMs || 0 };
}
