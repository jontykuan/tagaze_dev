import type { MasterItem } from '../../data/items';

export type CirculationAction = 'auction' | 'mail' | 'shop_sell' | 'storage';

const ACTION_FLAG_MAP: Record<
  CirculationAction,
  keyof Pick<MasterItem, 'auctionable' | 'mailable' | 'sellableToShop' | 'storable'>
> = {
  auction: 'auctionable',
  mail: 'mailable',
  shop_sell: 'sellableToShop',
  storage: 'storable',
};

export function assertItemCirculationAllowed(
  item: MasterItem,
  action: CirculationAction
): { allowed: boolean; reason?: string } {
  const allowed = item[ACTION_FLAG_MAP[action]] !== false;
  return allowed ? { allowed: true } : { allowed: false, reason: `Item ${item.id} is not allowed for ${action}.` };
}
