import { ItemCount } from './talentLiberator';

export const FUSION_CATALYST_ID = 'MT54001';

export interface FusionInput {
  targetTalentId: string;
  rawTalentIds: string[];
  ownedTalentIds: string[];
  inventory: ItemCount[];
}

export interface FusionResult {
  success: boolean;
  fusedTalentId?: string;
  updatedTalentIds: string[];
  updatedInventory: ItemCount[];
}

export class TalentFusionLiberator {
  public static fuse(input: FusionInput): FusionResult {
    const hasAllRaw = input.rawTalentIds.every(id => input.ownedTalentIds.includes(id));
    const gem = input.inventory.find(i => i.id === FUSION_CATALYST_ID && i.count >= 1);
    if (!hasAllRaw || !gem) {
      return { success: false, updatedTalentIds: input.ownedTalentIds, updatedInventory: input.inventory };
    }

    const nextTalents = input.ownedTalentIds.filter(id => !input.rawTalentIds.includes(id));
    nextTalents.push(input.targetTalentId);

    const nextInv = input.inventory.map(i => i.id === FUSION_CATALYST_ID ? { ...i, count: i.count - 1 } : { ...i });
    return { success: true, fusedTalentId: input.targetTalentId, updatedTalentIds: nextTalents, updatedInventory: nextInv };
  }
}
