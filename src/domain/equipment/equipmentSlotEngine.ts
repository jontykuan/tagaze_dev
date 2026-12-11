export interface BodySlotDefinition {
  key: string;
  name: string;
  allowedTypes: string[];
}

export type BodySlotKey =
  | '頭上'
  | '頭中'
  | '頭下'
  | '上身'
  | '下身'
  | '內著'
  | '足部'
  | '主手'
  | '副手'
  | '耳環'
  | '項鍊'
  | '飾品L'
  | '飾品R'
  // Legacy alias support
  | '右手'
  | '左手';

export const CANONICAL_BODY_SLOTS: BodySlotDefinition[] = [
  { key: '頭上', name: '頭上', allowedTypes: ['HELMET', 'HEAD_TOP'] },
  { key: '頭中', name: '頭中', allowedTypes: ['HEAD_MID', 'MASK', 'HELMET'] },
  { key: '頭下', name: '頭下', allowedTypes: ['HEAD_BOTTOM', 'MASK'] },
  { key: '上身', name: '上身', allowedTypes: ['ARMOR', 'BODY_TOP'] },
  { key: '下身', name: '下身', allowedTypes: ['ARMOR', 'BODY_BOTTOM', 'PANTS'] },
  { key: '內著', name: '內著', allowedTypes: ['UNDERWEAR', 'ARMOR'] },
  { key: '足部', name: '足部', allowedTypes: ['BOOTS', 'FEET', 'ARMOR'] },
  { key: '主手', name: '主手', allowedTypes: ['WEAPON', 'MAIN_HAND', 'RIGHT_HAND'] },
  { key: '副手', name: '副手', allowedTypes: ['SHIELD', 'WEAPON', 'OFF_HAND', 'LEFT_HAND'] },
  { key: '耳環', name: '耳環', allowedTypes: ['EARRINGS', 'ACCESSORY'] },
  { key: '項鍊', name: '項鍊', allowedTypes: ['NECKLACE', 'ACCESSORY'] },
  { key: '飾品L', name: '飾品L', allowedTypes: ['ACCESSORY'] },
  { key: '飾品R', name: '飾品R', allowedTypes: ['ACCESSORY'] },
];

export class EquipmentSlotEngine {
  public static getBodySlots(): BodySlotDefinition[] {
    return CANONICAL_BODY_SLOTS;
  }

  public static normalizeSlotKey(k?: string): string | undefined {
    if (!k) return undefined;
    if (k === '右手') return '主手';
    if (k === '左手') return '副手';
    return k;
  }

  public static getEquippedItemForSlot(
    slotKey: string,
    equippedItems: Array<{ id: string; itemId: string; equippedSlot?: string; item?: any }>,
    itemDefs: Array<{ id: string; name: string; occupiesSlots?: string[]; [key: string]: any }>
  ): any | null {
    const normalizedTarget = this.normalizeSlotKey(slotKey);
    const eq = equippedItems.find(entry => {
      if (this.normalizeSlotKey(entry.equippedSlot) === normalizedTarget) return true;
      const def = entry.item || itemDefs.find(it => it.id === entry.itemId);
      return def?.occupiesSlots && def.occupiesSlots.some((s: string) => this.normalizeSlotKey(s) === normalizedTarget);
    });

    if (!eq) return null;
    return eq.item || itemDefs.find(it => it.id === eq.itemId) || null;
  }
}
export function equipItemIntoSlot(equippedItems: any[], slot: string, item: any) {
  const filtered = equippedItems.filter(e => e.equippedSlot !== slot);
  filtered.push({ id: item.id || `eq_${Date.now()}`, itemId: item.id, equippedSlot: slot, item });
  return filtered;
}

export function unequipItemFromSlot(equippedItems: any[], slot: string) {
  return equippedItems.filter(e => e.equippedSlot !== slot);
}
