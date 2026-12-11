import type { ClientCommand, AuthoritativeGameState } from '../../../domain/protocol/types';
import { calculateDerivedStats } from '../../../domain/character/character';
import type { EquipmentSlotKey } from '../../../domain/character/types';

export async function handleEquipItem(
  command: ClientCommand<{ characterId: string; itemId: string; targetSlot: EquipmentSlotKey }>,
  state: AuthoritativeGameState
): Promise<AuthoritativeGameState> {
  const { itemId, targetSlot } = command.payload;
  const invItem = state.inventory.find(i => i.itemId === itemId && !i.isEquipped);
  if (!invItem) {
    throw new Error(`Item ${itemId} not available in inventory`);
  }

  const updatedChar = { ...state.character };
  updatedChar.equipment = {
    ...(updatedChar.equipment || {}),
    [targetSlot]: {
      slot: targetSlot,
      itemId,
      instanceId: invItem.id,
      enhancementLevel: 0
    }
  };

  const updatedInv = state.inventory.map(item =>
    item.id === invItem.id ? { ...item, isEquipped: true } : item
  );

  updatedChar.combatStats = calculateDerivedStats(updatedChar);

  return {
    ...state,
    character: updatedChar,
    inventory: updatedInv
  };
}

export async function handleUnequipItem(
  command: ClientCommand<{ characterId: string; slot: EquipmentSlotKey }>,
  state: AuthoritativeGameState
): Promise<AuthoritativeGameState> {
  const { slot } = command.payload;
  const equipment = state.character.equipment || {};
  const equipped = equipment[slot];
  if (!equipped) {
    return state;
  }

  const updatedChar = { ...state.character };
  updatedChar.equipment = {
    ...equipment,
    [slot]: null
  };

  const updatedInv = state.inventory.map(item =>
    item.id === equipped.instanceId || item.itemId === equipped.itemId
      ? { ...item, isEquipped: false }
      : item
  );

  updatedChar.combatStats = calculateDerivedStats(updatedChar);

  return {
    ...state,
    character: updatedChar,
    inventory: updatedInv
  };
}
