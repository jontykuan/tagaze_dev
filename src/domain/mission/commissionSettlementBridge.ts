export interface SettlementDelta {
  silverDelta?: number;
  expDelta?: number;
  marksDelta?: Partial<Record<'might' | 'endur' | 'mercy' | 'aware' | 'labor' | 'foison', number>>;
  lootItems?: Array<{ id: string; count: number }>;
  returnedConsumables?: Array<{ id: string; count: number }>;
}

export interface TownCharacterSnapshot {
  id: string;
  silver: number;
  exp: number;
  equippedItems: Record<string, string>;
  inventory: Array<{ id: string; count: number }>;
  marks: Record<'might' | 'endur' | 'mercy' | 'aware' | 'labor' | 'foison', number>;
}

export class CommissionSettlementBridge {
  public static applyDelta(char: TownCharacterSnapshot, delta: SettlementDelta): TownCharacterSnapshot {
    const nextMarks = { ...char.marks };
    if (delta.marksDelta) {
      for (const [k, v] of Object.entries(delta.marksDelta) as Array<[keyof typeof nextMarks, number]>) {
        nextMarks[k] = (nextMarks[k] ?? 0) + (v ?? 0);
      }
    }
    const nextInv = [...char.inventory, ...(delta.lootItems ?? []), ...(delta.returnedConsumables ?? [])];
    return {
      ...char,
      silver: char.silver + (delta.silverDelta ?? 0),
      exp: char.exp + (delta.expDelta ?? 0),
      marks: nextMarks,
      inventory: nextInv
    };
  }
}
