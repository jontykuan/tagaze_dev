import { MasterItem } from '../../data/items';

export interface PouchCharacterInput {
  equippedItems: MasterItem[];
}

export function getAvailablePouchSlots(character: PouchCharacterInput): number {
  let slots = 2; // Base slots
  for (const item of character.equippedItems) {
    if (item.specialEffects?.includes('EXTRA_POUCH_SLOT_1')) {
      slots += 1;
    } else if (item.specialEffects?.includes('EXTRA_POUCH_SLOT_2')) {
      slots += 2;
    }
  }
  return slots;
}

export function hasEquippedArrows(pouchItems: MasterItem[]): boolean {
  return pouchItems.some(i => i.specialEffects?.includes('ARROW_AMMO') || i.id.includes('arrow'));
}
