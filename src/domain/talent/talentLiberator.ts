export interface ItemCount { id: string; count: number; }
export interface LiberationInput {
  talentId: string;
  isRequirementMet: boolean;
  inventory: ItemCount[];
}

export interface LiberationResult {
  success: boolean;
  unlockedTalentId?: string;
  updatedInventory: ItemCount[];
}

export class TalentLiberator {
  public static liberate(input: LiberationInput): LiberationResult {
    if (!input.isRequirementMet) return { success: false, updatedInventory: input.inventory };
    const dust = input.inventory.find(i => i.id === 'MT51001' && i.count >= 1);
    if (!dust) return { success: false, updatedInventory: input.inventory };

    const updated = input.inventory.map(i => i.id === 'MT51001' ? { ...i, count: i.count - 1 } : { ...i });
    return { success: true, unlockedTalentId: input.talentId, updatedInventory: updated };
  }
}
