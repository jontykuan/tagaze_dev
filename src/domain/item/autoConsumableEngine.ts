import { MasterItem } from '../../data/items';

export interface TriggerContext {
  currentHp: number;
  maxHp: number;
  hasDebuff: boolean;
}

export interface AutoConsumableResult {
  triggered: boolean;
  usedItemId?: string;
  actionGaugeCost: number;
}

export function evaluateAutoConsumable(ctx: TriggerContext, pouchItems: MasterItem[]): AutoConsumableResult {
  const hpPct = (ctx.currentHp / ctx.maxHp) * 100;

  for (const item of pouchItems) {
    if (item.specialEffects?.includes('TRIGGER_HP_LTE_40') && hpPct <= 40) {
      return {
        triggered: true,
        usedItemId: item.id,
        actionGaugeCost: 10
      };
    }
  }

  return { triggered: false, actionGaugeCost: 0 };
}
