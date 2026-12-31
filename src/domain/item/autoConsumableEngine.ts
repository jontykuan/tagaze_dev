import { MasterItem } from '../../data/items';

export interface TriggerContext {
  currentHp: number;
  maxHp: number;
  hasDebuff: boolean;
}

export interface AutoConsumableResult {
  triggered: boolean;
  usedItemId?: string;
  healAmount?: number;
  actionGaugeCost: number;
}

export function parseRestoreHpAmount(item: Pick<MasterItem, 'specialEffects'>): number {
  for (const eff of item.specialEffects ?? []) {
    const m = /^RESTORE_HP_(\d+)$/.exec(eff);
    if (m) return Number(m[1]);
  }
  return 0;
}

export function evaluateAutoConsumable(ctx: TriggerContext, pouchItems: MasterItem[]): AutoConsumableResult {
  const hpPct = ctx.maxHp > 0 ? (ctx.currentHp / ctx.maxHp) * 100 : 100;

  for (const item of pouchItems) {
    if (item.specialEffects?.includes('TRIGGER_HP_LTE_40') && hpPct <= 40) {
      return {
        triggered: true,
        usedItemId: item.id,
        healAmount: parseRestoreHpAmount(item),
        actionGaugeCost: 10
      };
    }
  }

  return { triggered: false, actionGaugeCost: 0 };
}
