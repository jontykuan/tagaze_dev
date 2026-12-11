export interface PartyHarvestSkill { readonly id: string; readonly tags: readonly string[]; }
export interface CorpseHarvestResult { readonly canHarvest: boolean; readonly lootAllowed: boolean; }

export function evaluateCorpseHarvest(skills: readonly PartyHarvestSkill[]): CorpseHarvestResult {
  const hasHarvestSkill = skills.some(s => s.tags.includes('corpse_harvest'));
  return { canHarvest: hasHarvestSkill, lootAllowed: hasHarvestSkill };
}
