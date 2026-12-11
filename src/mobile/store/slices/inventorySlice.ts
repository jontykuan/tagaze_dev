import {
  BodySlotKey,
  CANONICAL_BODY_SLOTS,
  equipItemIntoSlot,
  unequipItemFromSlot
} from '../../../domain/equipment/equipmentSlotEngine';
import { MasterItem, SEEDED_ITEMS, findMasterItem } from '../../../server/db/gameData';

export interface InventoryItem {
  id: string;
  itemId: string;
  quantity: number;
  isEquipped: boolean;
  equippedSlot?: BodySlotKey;
  item?: MasterItem;
}

export class InventorySlice {
  public inventory: InventoryItem[] = [];
  private notifyFn: () => void;
  private logSystemEventFn: (msg: string, linkTab?: any) => void;

  constructor(notifyFn: () => void, logSystemEventFn: (msg: string, linkTab?: any) => void) {
    this.notifyFn = notifyFn;
    this.logSystemEventFn = logSystemEventFn;
  }

  public grantNarrativeItems(itemIds: string[], allItemDefs: MasterItem[] = SEEDED_ITEMS, qty: number = 1) {
    let hasChanged = false;
    for (const itemId of itemIds) {

      const itemDef = allItemDefs.find(it => it.id === itemId) || findMasterItem(itemId);
      const isEquipment = itemDef && (itemDef.itemType === 'WEAPON' || itemDef.itemType === 'ARMOR');

      // Unique narrative equipment must not be granted multiple times
      if (isEquipment && this.inventory.some(i => i.itemId === itemId)) {
        continue;
      }

      const existing = this.inventory.find(i => i.itemId === itemId && !i.isEquipped);

      if (existing && !isEquipment) {
        existing.quantity = (existing.quantity || 1) + qty;
        hasChanged = true;
        if (itemDef) {
          this.logSystemEventFn(`獲得 [${itemDef.name}] ${qty} 個`, 'menu');
        }
      } else {
        this.inventory.push({
          id: `inv_${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          itemId: itemId,
          quantity: qty,
          isEquipped: false,
          item: itemDef
        });
        hasChanged = true;
        if (itemDef) {
          this.logSystemEventFn(`獲得 [${itemDef.name}] ${qty} 個`, 'menu');
        }
      }
    }
    if (hasChanged) {
      this.notifyFn();
    }
  }

  public equipItemToSlot(bagId: string, targetSlot?: string): boolean {
    const item = this.inventory.find(i => i.id === bagId || i.itemId === bagId);
    if (!item) return false;

    const itemDef = item.item || findMasterItem(item.itemId);
    const normalizedTarget = targetSlot === 'mainHand' || targetSlot === '右手'
      ? '主手'
      : targetSlot === 'offHand' || targetSlot === '左手'
        ? '副手'
        : targetSlot;
    const slot = normalizedTarget || itemDef?.defaultSlot || (itemDef?.occupiesSlots && itemDef.occupiesSlots[0]) || (itemDef?.itemType === 'WEAPON' ? '主手' : '上身');

    // Unequip any other item currently occupying this slot or overlapping slots
    const targetSlots = (itemDef?.occupiesSlots && itemDef.occupiesSlots.length > 1) ? itemDef.occupiesSlots : [slot];
    for (const other of this.inventory) {
      if (other !== item && other.isEquipped) {
        const otherDef = other.item || findMasterItem(other.itemId);
        const otherSlots = (otherDef?.occupiesSlots && otherDef.occupiesSlots.length > 1) ? otherDef.occupiesSlots : (other.equippedSlot ? [other.equippedSlot] : (otherDef?.occupiesSlots || []));
        const hasOverlap = targetSlots.some(s => otherSlots.includes(s as any) || other.equippedSlot === s);
        if (hasOverlap) {
          other.isEquipped = false;
          other.equippedSlot = undefined;
        }
      }
    }

    item.isEquipped = true;
    item.equippedSlot = slot as any;
    this.logSystemEventFn(`[系統] 裝備 [${itemDef?.name || item.itemId}]。`, 'menu');
    this.notifyFn();
    return true;
  }

  public equipGear(bagId: string, targetSlot?: string): boolean {
    return this.equipItemToSlot(bagId, targetSlot);
  }

  public unequipItem(bagId: string): boolean {
    const item = this.inventory.find(i => i.id === bagId || i.itemId === bagId);
    if (!item || !item.isEquipped) return false;

    const itemDef = item.item || findMasterItem(item.itemId);
    item.isEquipped = false;
    item.equippedSlot = undefined;
    this.logSystemEventFn(`[系統] 卸下 [${itemDef?.name || item.itemId}]。`, 'menu');
    this.notifyFn();
    return true;
  }

  public unequipGear(bagId: string): boolean {
    return this.unequipItem(bagId);
  }

  public toggleEquipItem(bagId: string): boolean {
    const item = this.inventory.find(i => i.id === bagId || i.itemId === bagId);
    if (!item) return false;
    if (item.isEquipped) {
      return this.unequipItem(bagId);
    } else {
      return this.equipItemToSlot(bagId);
    }
  }

  public discardInventoryItem(bagId: string, quantity: number = 1): boolean {
    const idx = this.inventory.findIndex(i => i.id === bagId || i.itemId === bagId);
    if (idx === -1) return false;
    const item = this.inventory[idx];
    const itemDef = item.item || findMasterItem(item.itemId);
    const removedQty = Math.min(item.quantity || 1, quantity);
    if (item.quantity > quantity) {
      item.quantity -= quantity;
    } else {
      this.inventory.splice(idx, 1);
    }
    this.logSystemEventFn(`失去了 [${itemDef?.name || item.itemId}] ${removedQty} 個`, 'menu');
    this.notifyFn();
    return true;
  }

  public removeItemByItemId(itemId: string): boolean {
    const idx = this.inventory.findIndex(i => i.itemId === itemId);
    if (idx !== -1) {
      const item = this.inventory[idx];
      const itemDef = item.item || findMasterItem(itemId);
      const removedQty = item.quantity || 1;
      this.inventory.splice(idx, 1);
      this.logSystemEventFn(`失去了 [${itemDef?.name || itemId}] ${removedQty} 個`, 'menu');
      this.notifyFn();
      return true;
    }
    return false;
  }

  public hasItem(itemId: string): boolean {
    return this.inventory.some(i => i.itemId === itemId);
  }

  public getItemQty(itemId: string): number {
    return this.inventory
      .filter(i => i.itemId === itemId)
      .reduce((sum, item) => sum + (item.quantity || 1), 0);
  }

  public removeItemQty(itemId: string, count: number): boolean {
    let remaining = count;
    for (let i = this.inventory.length - 1; i >= 0; i--) {
      const item = this.inventory[i];
      if (item.itemId === itemId) {
        const itemQty = item.quantity || 1;
        if (itemQty <= remaining) {
          remaining -= itemQty;
          this.inventory.splice(i, 1);
        } else {
          item.quantity -= remaining;
          remaining = 0;
        }
        if (remaining <= 0) break;
      }
    }
    const removedQty = count - Math.max(0, remaining);
    if (removedQty > 0) {
      const itemDef = findMasterItem(itemId);
      this.logSystemEventFn(`失去了 [${itemDef?.name || itemId}] ${removedQty} 個`, 'menu');
    }
    this.notifyFn();
    return remaining <= 0;
  }

  public reset() {
    this.inventory = [];
  }

  public validateDualWieldIntegrity(hasDualWieldSkill: boolean): number {
    if (hasDualWieldSkill) return 0;
    let count = 0;
    for (const item of this.inventory) {
      if (item.isEquipped && item.equippedSlot === '副手' && item.item?.itemType === 'WEAPON') {
        item.isEquipped = false;
        item.equippedSlot = undefined;
        count++;
      }
    }
    if (count > 0) this.notifyFn();
    return count;
  }
}
